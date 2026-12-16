import { PrismaClient, AssetCategory, RiskLevel, SensorType, AlertStatus, UserRole } from '@prisma/client';
import crypto from 'crypto';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

function sha256(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

async function seedAuditEntry(
  sequence: number,
  action: string,
  entityType: string,
  entityId: string,
  actorId: string,
  payload: Record<string, unknown>,
  previousHash: string
): Promise<string> {
  const payloadHash = sha256(JSON.stringify(payload));
  const rawBlock = `${sequence}|${action}|${entityType}|${entityId}|${actorId}|${payloadHash}|${previousHash}`;
  const currentHash = sha256(rawBlock);

  await prisma.auditLedger.upsert({
    where: { sequence },
    update: {},
    create: {
      sequence,
      action,
      entityType,
      entityId,
      actorId,
      payloadHash,
      previousHash,
      currentHash,
    },
  });

  return currentHash;
}

async function main() {
  const adminPassword = process.env.ATHIR_ADMIN_PASSWORD;
  const supervisorPassword = process.env.ATHIR_SUPERVISOR_PASSWORD;
  const researcherPassword = process.env.ATHIR_RESEARCHER_PASSWORD;
  if (!adminPassword || !supervisorPassword || !researcherPassword) {
    throw new Error('Set ATHIR_ADMIN_PASSWORD, ATHIR_SUPERVISOR_PASSWORD, and ATHIR_RESEARCHER_PASSWORD before seeding.');
  }

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@turath-guard.sa' },
    update: {},
    create: {
      email: 'admin@turath-guard.sa',
      nameAr: 'مسؤول النظام',
      passwordHash: hashPassword(adminPassword),
      role: UserRole.SYSTEM_ADMIN,
      isActive: true,
    },
  });

  const supervisorUser = await prisma.user.upsert({
    where: { email: 'supervisor@turath-guard.sa' },
    update: {},
    create: {
      email: 'supervisor@turath-guard.sa',
      nameAr: 'مشرف أمني',
      passwordHash: hashPassword(supervisorPassword),
      role: UserRole.SECURITY_SUPERVISOR,
      isActive: true,
    },
  });

  const researcherUser = await prisma.user.upsert({
    where: { email: 'researcher@turath-guard.sa' },
    update: {},
    create: {
      email: 'researcher@turath-guard.sa',
      nameAr: 'باحث أثري',
      passwordHash: hashPassword(researcherPassword),
      role: UserRole.RESEARCHER,
      isActive: true,
    },
  });

  const siteHijr = await prisma.heritageSite.upsert({
    where: { code: 'SA-ULA-01' },
    update: {},
    create: {
      code: 'SA-ULA-01',
      nameAr: 'الحِجْر (مدائن صالح)',
      nameEn: 'Hegra',
      region: 'العُلا',
      latitude: 26.7889,
      longitude: 37.9564,
    },
  });

  const siteJeddah = await prisma.heritageSite.upsert({
    where: { code: 'SA-JED-02' },
    update: {},
    create: {
      code: 'SA-JED-02',
      nameAr: 'جدة التاريخية (البلد)',
      nameEn: 'Historic Jeddah',
      region: 'مكة المكرمة',
      latitude: 21.4858,
      longitude: 39.1862,
    },
  });

  const assetTomb = await prisma.heritageAsset.upsert({
    where: { registryNumber: 'REG-2026-00104' },
    update: {},
    create: {
      registryNumber: 'REG-2026-00104',
      titleAr: 'واجهة قبر لحيان بن كوزا النبطي',
      descriptionAr: 'واجهة صخرية منحوتة بدقة توثق العمارة النبطية مع نقش تأسيسي محفوظ.',
      era: 'القرن الأول الميلادي (النبطية)',
      category: AssetCategory.ARCHITECTURAL,
      riskLevel: RiskLevel.MEDIUM,
      model3dUrl: 'https://assets.turath-guard.example/3d/lahyan-tomb.glb',
      pointCloudUrl: 'https://assets.turath-guard.example/lidar/lahyan-tomb.las',
      digitalFingerprint: sha256('REG-2026-00104:LAHYAN_TOMB_V1'),
      siteId: siteHijr.id,
    },
  });

  const assetBayt = await prisma.heritageAsset.upsert({
    where: { registryNumber: 'REG-2026-00219' },
    update: {},
    create: {
      registryNumber: 'REG-2026-00219',
      titleAr: 'رواشين وخشب بيت نصيف التاريخي',
      descriptionAr: 'عناصر خشبية ومعمارية ساحلية تتطلب ضبطاً دقيقاً للرطوبة والتهوية.',
      era: 'القرن التاسع عشر الميلادي',
      category: AssetCategory.ARCHITECTURAL,
      riskLevel: RiskLevel.HIGH,
      model3dUrl: 'https://assets.turath-guard.example/3d/nasseef-rawashin.glb',
      digitalFingerprint: sha256('REG-2026-00219:NASSEEF_RAWASHIN_V1'),
      siteId: siteJeddah.id,
    },
  });

  const sensorVibration = await prisma.ioTSensor.upsert({
    where: { hardwareId: 'SENS-VIB-ULA-09' },
    update: {},
    create: {
      hardwareId: 'SENS-VIB-ULA-09',
      type: SensorType.VIBRATION_SEISMIC,
      isActive: true,
      batteryLevel: 92,
      minThreshold: 0,
      maxThreshold: 1.5,
      siteId: siteHijr.id,
    },
  });

  const sensorEnv = await prisma.ioTSensor.upsert({
    where: { hardwareId: 'SENS-ENV-JED-04' },
    update: {},
    create: {
      hardwareId: 'SENS-ENV-JED-04',
      type: SensorType.TEMPERATURE_HUMIDITY,
      isActive: true,
      batteryLevel: 87,
      minThreshold: 30,
      maxThreshold: 75,
      siteId: siteJeddah.id,
    },
  });

  await prisma.telemetryReading.createMany({
    data: [
      { sensorId: sensorVibration.id, metricName: 'vibration_hz', value: 0.42, unit: 'Hz' },
      { sensorId: sensorEnv.id, metricName: 'humidity', value: 64.5, unit: '%' },
      { sensorId: sensorEnv.id, metricName: 'temperature', value: 29.2, unit: '°C' },
    ],
  });

  const alert1 = await prisma.securityAlert.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      titleAr: 'ارتفاع نسبي في الرطوبة قرب العناصر الخشبية',
      detailsAr: 'رصد حساس SENS-ENV-JED-04 ارتفاعاً مؤقتاً في الرطوبة يستدعي التحقق من التهوية.',
      severity: RiskLevel.HIGH,
      status: AlertStatus.OPEN,
      siteId: siteJeddah.id,
      assetId: assetBayt.id,
      sensorId: sensorEnv.id,
    },
  });

  let chainHash = '0'.repeat(64);
  chainHash = await seedAuditEntry(
    1,
    'ASSET_REGISTERED',
    'HeritageAsset',
    assetTomb.id,
    adminUser.id,
    { registryNumber: assetTomb.registryNumber, siteCode: siteHijr.code },
    chainHash
  );
  chainHash = await seedAuditEntry(
    2,
    'ASSET_REGISTERED',
    'HeritageAsset',
    assetBayt.id,
    adminUser.id,
    { registryNumber: assetBayt.registryNumber, siteCode: siteJeddah.code },
    chainHash
  );
  await seedAuditEntry(
    3,
    'AUTO_ALERT_TRIGGERED',
    'SecurityAlert',
    alert1.id,
    `${supervisorUser.id}:IOT:${sensorEnv.hardwareId}`,
    { alertId: alert1.id, severity: alert1.severity, researcherRef: researcherUser.id },
    chainHash
  );

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
