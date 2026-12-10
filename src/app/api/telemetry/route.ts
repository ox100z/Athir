import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordImmutableAudit } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requirePermission(req, 'telemetry:write');
  if (errorResponse || !actor) return errorResponse!;

  try {
    const { hardwareId, metricName, value, unit, batteryLevel } = await req.json();

    const sensor = await prisma.ioTSensor.findUnique({
      where: { hardwareId },
      include: { site: true },
    });

    if (!sensor || !sensor.isActive) {
      return NextResponse.json({ success: false, error: 'الحساس غير مسجل أو معطل' }, { status: 404 });
    }

    const [reading] = await prisma.$transaction([
      prisma.telemetryReading.create({
        data: { sensorId: sensor.id, metricName, value: Number(value), unit },
      }),
      prisma.ioTSensor.update({
        where: { id: sensor.id },
        data: {
          lastHeartbeatAt: new Date(),
          ...(batteryLevel !== undefined ? { batteryLevel: Number(batteryLevel) } : {}),
        },
      }),
    ]);

    let triggeredAlert = null;
    const isHigh = sensor.maxThreshold !== null && value > sensor.maxThreshold;
    const isLow = sensor.minThreshold !== null && value < sensor.minThreshold;

    if (isHigh || isLow) {
      triggeredAlert = await prisma.securityAlert.create({
        data: {
          titleAr: `تجاوز الحد المسموح: ${metricName} في ${sensor.site.nameAr}`,
          detailsAr: `سجل الحساس (${sensor.hardwareId}) قيمة ${value} ${unit}، وهي خارج النطاق الآمن.`,
          severity: sensor.type === 'VIBRATION_SEISMIC' || sensor.type === 'MOTION_PERIMETER' ? 'CRITICAL' : 'HIGH',
          siteId: sensor.siteId,
          sensorId: sensor.id,
        },
      });

      await recordImmutableAudit({
        action: 'AUTO_ALERT_TRIGGERED',
        entityType: 'SecurityAlert',
        entityId: triggeredAlert.id,
        actorId: `${actor.actorId}:IOT:${sensor.hardwareId}`,
        payload: { metricName, value, unit, alertId: triggeredAlert.id },
      });
    }

    return NextResponse.json({
      success: true,
      readingId: reading.id,
      alertTriggered: Boolean(triggeredAlert),
      alert: triggeredAlert,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'خطأ داخلي في الخادم';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
