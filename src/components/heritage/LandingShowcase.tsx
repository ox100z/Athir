'use client';

import React, { useState } from 'react';

interface LandingShowcaseProps {
  onEnterPortal: () => void;
  portalHref?: string;
}

interface StageItem {
  number: string;
  tag: string;
  regionBadge: string;
  headline: string;
  subline: string;
  metricLabel: string;
  metricValue: string;
  accentHex: string;
  darkScene?: boolean;
  isDheeAin?: boolean;
}

const STAGES: StageItem[] = [
  {
    number: '01',
    tag: 'AL-BAHAH HERITAGE • DHEE AIN',
    regionBadge: 'الباحة • قرية ذي عين الأثرية',
    headline: 'من ذي عين تبدأ الحكاية.',
    subline:
      'استلهام العمارة الجبلية في الباحة وقرية ذي عين المتدرجة على سفح الوادي لتوثيق الموروث المادي وحمايته بأدوات رقمية حديثة.',
    metricLabel: 'الموقع الأثري المرجعي',
    metricValue: 'DHEE AIN • AL-BAHAH SARAWAT',
    accentHex: '#C89D54',
    isDheeAin: true,
  },
  {
    number: '02',
    tag: 'DIGITAL REGISTRY • ARCHIVE',
    regionBadge: 'السجل الوطني للأصول',
    headline: 'وثّق الأصل. احفظ الجذور.',
    subline:
      'تدوين المواقع والبيوت الحجرية والقطع التراثية في سجل موحد يربط الحقبة التاريخية بالبيانات الوصفية الدقيقة.',
    metricLabel: 'معيار التوثيق',
    metricValue: 'REG-2026 • Heritage Registry',
    accentHex: '#C89D54',
  },
  {
    number: '03',
    tag: 'CRYPTOGRAPHIC FINGERPRINT',
    regionBadge: 'نزاهة البيانات الرقمية',
    headline: 'بصمة رقمية لا تتبدل.',
    subline:
      'توليد بصمة SHA-256 لكل أصل وملف توثيق لضمان بقاء السجل التراثي سليماً وغير قابل للتلاعب عبر الزمن.',
    metricLabel: 'خوارزمية التحقق',
    metricValue: 'SHA-256 Digital Fingerprint',
    accentHex: '#C89D54',
  },
  {
    number: '04',
    tag: 'IOT TELEMETRY • SENSORS',
    regionBadge: 'مراقبة البيئة والاهتزاز',
    headline: 'رصد لحظي. استجابة مبكرة.',
    subline:
      'متابعة الرطوبة والحرارة والاهتزازات المحيطة بالمواقع الحجرية والخشبية لتفادي عوامل التلف قبل تفاقمها.',
    metricLabel: 'الرصد الميداني الذكي',
    metricValue: 'Live Sensor Thresholds',
    accentHex: '#8DAD73',
  },
  {
    number: '05',
    tag: 'ALERT ORCHESTRATION & RBAC',
    regionBadge: 'الحوكمة والصلاحيات',
    headline: 'إنذار فوري وصلاحية دقيقة.',
    subline:
      'إطلاق تنبيهات تلقائية عند تجاوز الحدود الآمنة مع تنظيم الصلاحيات بين مسؤول النظام والمشرف الأمني والباحث الأثري.',
    metricLabel: 'إدارة التنبيهات والأدوار',
    metricValue: 'OPEN → RESOLVED • RBAC',
    accentHex: '#A32B38',
    darkScene: true,
  },
  {
    number: '06',
    tag: 'IMMUTABLE AUDIT CHAIN',
    regionBadge: 'سلسلة التدقيق المترابطة',
    headline: 'سلسلة تدقيق قابلة للفحص.',
    subline:
      'ربط كل عملية بتجزئة السجل السابق ضمن سلسلة متصلة تمنح الجهات المشرفة إثباتاً واضحاً لنزاهة العمليات.',
    metricLabel: 'فحص سلامة السجل',
    metricValue: 'Verified Hash Chain Integrity',
    accentHex: '#8DAD73',
  },
];

function DheeAinTerraceVisual({ accentHex }: { accentHex: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#C89D54]/30 bg-gradient-to-b from-[#2A2320] via-[#211B19] to-[#171312] p-4 text-[#FAF8F5]">
      {/* شارة قرية ذي عين */}
      <div className="flex items-center justify-between text-[11px]">
        <span className="rounded-full border border-[#C89D54]/40 bg-[#C89D54]/15 px-2.5 py-0.5 font-semibold text-[#E5C17B]">
          قرية ذي عين • الباحة
        </span>
        <span className="font-mono text-[#D6CEC2]/75">SARAWAT TERRACES</span>
      </div>

      {/* تجسيد هندسي لمدرجات ذي عين والبيوت الحجرية ونوافذ الخشب */}
      <div className="mt-4 space-y-2">
        <div className="mx-auto w-3/4 rounded-t-xl border border-[#C89D54]/25 bg-[#3A302B] px-3 py-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-[#C89D54]/70" />
            <span className="h-2.5 w-4 rounded-sm bg-[#C89D54]/70" />
            <span className="h-2.5 w-4 rounded-sm bg-[#C89D54]/70" />
            <span className="font-mono text-[10px] text-[#E5C17B]">UPPER TIER</span>
          </div>
        </div>

        <div className="mx-auto w-11/12 rounded-xl border border-[#C89D54]/25 bg-[#312824] px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#FAF8F5]">البيوت الحجرية المتدرجة</span>
            <span className="font-mono text-[10px] text-[#8DAD73]">STONE & JUNIPER</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#8DAD73]/25 bg-[#1B221D] px-3 py-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#CBE0B8]">عين الماء والمدرجات الزراعية</span>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentHex }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingShowcase({ onEnterPortal, portalHref = '#portal' }: LandingShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STAGES[activeIndex];
  const isDark = Boolean(current.darkScene);

  const handlePortalClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onEnterPortal) {
      e.preventDefault();
      onEnterPortal();
    }
  };

  return (
    <div
      dir="rtl"
      className={`min-h-screen transition-colors duration-500 ${
        isDark ? 'bg-[#161312] text-[#FAF8F5]' : 'bg-[#FAF8F5] text-[#231F20]'
      }`}
    >
      {/* شريط التنقل العلوي */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-500 ${
          isDark
            ? 'border-white/10 bg-[#161312]/90 text-[#FAF8F5]'
            : 'border-[#231F20]/10 bg-[#FAF8F5]/90 text-[#231F20]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold tracking-tight">أثَرْ</span>
                <span className="font-mono text-xs font-semibold tracking-widest text-[#C89D54]">
                  ATHAR
                </span>
              </div>
              <span className="text-[11px] opacity-70">تراث الباحة • ذي عين وحماية الأصول</span>
            </div>
          </div>

          {/* تنقل سريع يبرز قرية ذي عين والمراحل */}
          <nav className="hidden items-center gap-5 text-xs font-medium md:flex">
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className={`rounded-full px-3 py-1 transition ${
                activeIndex === 0
                  ? 'bg-[#C89D54]/20 font-bold text-[#9A702B]'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              قرية ذي عين
            </button>
            {STAGES.slice(1, 5).map((s, idx) => {
              const realIdx = idx + 1;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => setActiveIndex(realIdx)}
                  className={`font-mono transition ${
                    activeIndex === realIdx ? 'font-bold text-[#A32B38]' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {s.number}
                </button>
              );
            })}
          </nav>

          <a
            href={portalHref}
            onClick={handlePortalClick}
            className="rounded-full bg-[#231F20] px-5 py-2 text-xs font-bold text-[#FAF8F5] transition hover:bg-[#A32B38]"
          >
            دخول المنصة ←
          </a>
        </div>
      </header>

      {/* قسم تعريفي سريع بقرية ذي عين ضمن نسق الباحة */}
      <section className="border-b border-current/10 bg-[#F2ECE1]/70">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-md bg-[#231F20] px-2.5 py-1 font-bold text-[#C89D54]">
              قرية ذي عين الأثرية • الباحة
            </span>
            <span className="text-[#3A3230]">
              عمارة حجرية متدرجة على سفح الجبل، شرفات خشبية أصيلة، ومصدر مياه طبيعي يجسّد روح صون التراث.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="shrink-0 text-xs font-bold text-[#A32B38] underline underline-offset-4 hover:opacity-80"
          >
            عرض مشهد ذي عين (01)
          </button>
        </div>
      </section>

      {/* المساحة الرئيسية بأسلوب العرض المرحلي */}
      <main className="relative mx-auto flex min-h-[calc(100vh-135px)] max-w-7xl flex-col justify-between px-5 py-8 lg:py-12">
        <div className="grid flex-1 items-center gap-8 lg:grid-cols-12">
          {/* العمود الأيمن: العنوان الكبير والرقم المرحلي */}
          <div className="space-y-4 lg:col-span-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C89D54]/40 bg-[#C89D54]/10 px-3 py-1 text-[11px] font-bold text-[#9A702B]">
              <span>{current.regionBadge}</span>
            </div>
            <p className="font-mono text-[11px] font-semibold tracking-widest text-[#A32B38]">
              {current.tag}
            </p>
            <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-6xl">
              {current.headline}
            </h1>
            <div className="pt-3">
              <span
                className="font-mono text-5xl font-bold tracking-tighter sm:text-6xl"
                style={{ color: current.accentHex }}
              >
                {current.number}
              </span>
            </div>
          </div>

          {/* العمود الأوسط: المشهد البصري التفاعلي للمرحلة */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div
              className={`relative flex min-h-[21rem] w-full max-w-md flex-col justify-between rounded-3xl border p-6 shadow-2xl transition-all duration-500 ${
                isDark
                  ? 'border-white/15 bg-[#231F20] text-[#FAF8F5]'
                  : 'border-[#231F20]/10 bg-[#F4EFE6] text-[#231F20]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider opacity-70">
                  STAGE {current.number} / 06
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold"
                  style={{
                    backgroundColor: `${current.accentHex}22`,
                    color: isDark ? '#FAF8F5' : '#231F20',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: current.accentHex }}
                  />
                  ACTIVE
                </span>
              </div>

              <div className="my-4 space-y-3">
                {current.isDheeAin ? (
                  <DheeAinTerraceVisual accentHex={current.accentHex} />
                ) : (
                  <div className="space-y-2 py-6 text-center">
                    <p className="text-xs font-medium opacity-65">{current.metricLabel}</p>
                    <p
                      className="font-mono text-lg font-bold sm:text-xl"
                      style={{ color: current.accentHex }}
                    >
                      {current.metricValue}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-current/10 pt-3.5 text-xs opacity-80">
                <span>أثَرْ • نسق الباحة وذي عين</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + STAGES.length) % STAGES.length)}
                    className="rounded-lg border border-current/20 px-2.5 py-1 hover:opacity-100"
                    aria-label="المرحلة السابقة"
                  >
                    السابق
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % STAGES.length)}
                    className="rounded-lg bg-[#C89D54] px-3 py-1 font-bold text-[#231F20] hover:bg-[#D7B06A]"
                    aria-label="المرحلة التالية"
                  >
                    التالي
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* العمود الأيسر: الوصف المختصر ورابط الدخول */}
          <div className="space-y-5 lg:col-span-3">
            <p className="text-sm leading-relaxed opacity-85">{current.subline}</p>
            <a
              href={portalHref}
              onClick={handlePortalClick}
              className="inline-flex items-center gap-2 rounded-full bg-[#A32B38] px-5 py-2.5 text-xs font-bold text-[#FAF8F5] shadow transition hover:bg-[#8A222D]"
            >
              <span>ابدأ في المنصة</span>
              <span aria-hidden="true">←</span>
            </a>
          </div>
        </div>

        {/* شريط اختيار المراحل السفلي */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            {STAGES.map((stage, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={stage.number}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                    selected
                      ? 'bg-[#231F20] font-bold text-[#FAF8F5] ring-1 ring-[#C89D54]'
                      : 'border border-current/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  {stage.number}
                </button>
              );
            })}
          </div>

          <p className="text-xs opacity-65">
            منصة أثَرْ • مستلهمة من تراث الباحة وقرية ذي عين
          </p>
        </div>
      </main>
    </div>
  );
}
