'use client';

import React, { useEffect, useRef, useState } from 'react';

interface LandingShowcaseProps {
  onEnterPortal: () => void;
  portalHref?: string;
}

interface StageConfig {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  badgeText: string;
  visualScale: number;
  visualShiftY: number;
  visualOverlayTint: string;
  darkRail?: boolean;
}

const DHEE_AIN_IMAGE =
  'GEM_PHOTO_16E38C4B-8953-45FB-952F-FD482465F8EC_L0_001_recent_photo_FB9AB6CE-FA6B-4A8C-8CDB-EA1F801BA5C0.jpg';

const STAGES: StageConfig[] = [
  {
    number: '01',
    eyebrow: 'الباحة • قرية ذي عين الأثرية',
    title: 'صُنْ ذي عين. وثّق الجذور.',
    description:
      'من مدرجات قرية ذي عين الصخرية في الباحة تبدأ رحلة رقمنة التراث وحماية البيوت الحجرية والشرفات والمواقع الأثرية.',
    ctaLabel: 'دخول المنصة',
    badgeText: 'قرية ذي عين • الباحة',
    visualScale: 1,
    visualShiftY: 0,
    visualOverlayTint: 'rgba(35, 31, 32, 0.14)',
  },
  {
    number: '02',
    eyebrow: 'توثيق وبصمة رقمية • SHA-256',
    title: 'بصمة رقمية لكل أصل.',
    description:
      'ربط كل أصل وموقع في ذي عين بسجل رقمي موحد وبصمة تشفيرية تتحقق من سلامة البيانات وتمنع التعديل غير المصرّح به.',
    ctaLabel: 'استعراض البوابة',
    badgeText: 'SHA-256 Registry',
    visualScale: 1.06,
    visualShiftY: -8,
    visualOverlayTint: 'rgba(200, 157, 84, 0.18)',
  },
  {
    number: '03',
    eyebrow: 'مراقبة ذكية • IOT TELEMETRY',
    title: 'رصد لحظي للموقع والبيئة.',
    description:
      'متابعة مستمرة للرطوبة والحرارة والاهتزازات حول الأبنية الحجرية والمدرجات الجبلية لضمان استقرارها.',
    ctaLabel: 'فتح الرصد',
    badgeText: 'Live Sensor Stream',
    visualScale: 1.12,
    visualShiftY: 6,
    visualOverlayTint: 'rgba(141, 173, 115, 0.20)',
  },
  {
    number: '04',
    eyebrow: 'تنبيهات فورية • ALERT FLOW',
    title: 'تجاوز الحد يطلق الإنذار.',
    description:
      'توليد تنبيه تلقائي فوري عند رصد أي قراءة تتجاوز الحدود المحددة لتوجيه فرق المتابعة والإشراف دون تأخير.',
    ctaLabel: 'إدارة التنبيهات',
    badgeText: 'Automated Alerting',
    visualScale: 1.16,
    visualShiftY: -6,
    visualOverlayTint: 'rgba(163, 43, 56, 0.24)',
    darkRail: true,
  },
  {
    number: '05',
    eyebrow: 'صلاحيات دقيقة • RBAC',
    title: 'كل دور بصلاحيته الواضحة.',
    description:
      'فصل منضبط بين مسؤول النظام والمشرف الأمني والباحث الأثري لحماية العمليات الحساسة وتنظيم الوصول.',
    ctaLabel: 'تجربة الصلاحيات',
    badgeText: 'Role-Based Access',
    visualScale: 1.08,
    visualShiftY: 4,
    visualOverlayTint: 'rgba(35, 31, 32, 0.22)',
  },
  {
    number: '06',
    eyebrow: 'سجل تدقيق مترابط • AUDIT CHAIN',
    title: 'سلسلة تدقيق قابلة للفحص.',
    description:
      'توثيق العمليات في سلسلة تجزئة مترابطة تتيح تشغيل فحص السلامة والتأكد من ترابط السجلات في أي وقت.',
    ctaLabel: 'دخول إلى أثَرْ',
    badgeText: 'Verified Hash Chain',
    visualScale: 1.03,
    visualShiftY: 0,
    visualOverlayTint: 'rgba(200, 157, 84, 0.16)',
  },
];

export function LandingShowcase({
  onEnterPortal,
  portalHref = '#portal',
}: LandingShowcaseProps) {
  const [activeStage, setActiveStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const current = STAGES[activeStage];

  // أتمتة الانتقال السلس بين المراحل (قابلة للإيقاف أو التبديل الفوري عند التفاعل)
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % STAGES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  // تتبع تقدم التمرير ومزامنة المرحلة النشطة تلقائياً
  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.scrollHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      setScrollProgress(scrolled / totalScrollable);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-stage-index'));
            if (!Number.isNaN(idx)) {
              setActiveStage(idx);
            }
          }
        });
      },
      { threshold: 0.55 }
    );

    stageRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const selectStage = (index: number) => {
    setAutoPlay(false);
    setActiveStage(index);
    const targetEl = stageRefs.current[index];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handlePortalNavigation = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onEnterPortal) {
      e.preventDefault();
      onEnterPortal();
    }
  };

  return (
    <div
      ref={containerRef}
      dir="rtl"
      className="relative min-h-screen bg-[#F5F2EC] text-[#231F20] selection:bg-[#231F20] selection:text-[#F5F2EC]"
    >
      {/* شريط التقدم العلوي الدقيق */}
      <div className="fixed top-0 right-0 left-0 z-40 h-0.5 bg-[#231F20]/10">
        <div
          className="h-full bg-[#231F20] transition-all duration-200"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      {/* شريط التنقل العلوي المشابه للفيديو */}
      <header className="sticky top-0 z-30 border-b border-[#231F20]/10 bg-[#F5F2EC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="text-base font-black tracking-tight text-[#231F20]">أثَرْ</span>
            <span className="font-mono text-[11px] font-semibold tracking-widest text-[#9A702B]">
              ATHAR
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#231F20]/80 md:flex">
            <button
              type="button"
              onClick={() => selectStage(0)}
              className={`transition hover:text-[#231F20] ${
                activeStage === 0 ? 'font-bold text-[#231F20] underline underline-offset-4' : ''
              }`}
            >
              ذي عين
            </button>
            <button
              type="button"
              onClick={() => selectStage(1)}
              className={`transition hover:text-[#231F20] ${
                activeStage === 1 ? 'font-bold text-[#231F20] underline underline-offset-4' : ''
              }`}
            >
              التوثيق
            </button>
            <button
              type="button"
              onClick={() => selectStage(2)}
              className={`transition hover:text-[#231F20] ${
                activeStage === 2 ? 'font-bold text-[#231F20] underline underline-offset-4' : ''
              }`}
            >
              الرصد
            </button>
            <button
              type="button"
              onClick={() => selectStage(5)}
              className={`transition hover:text-[#231F20] ${
                activeStage === 5 ? 'font-bold text-[#231F20] underline underline-offset-4' : ''
              }`}
            >
              التدقيق
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="rounded-full border border-[#231F20]/20 px-3 py-1.5 text-[11px] font-semibold text-[#231F20] transition hover:bg-[#231F20]/5"
            >
              {autoPlay ? 'إيقاف الأتمتة' : 'تشغيل الأتمتة'}
            </button>

            <a
              href={portalHref}
              onClick={handlePortalNavigation}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#231F20] px-4 py-1.5 text-xs font-bold text-[#FAF8F5] transition hover:bg-[#A32B38]"
            >
              <span>دخول المنصة</span>
              <span aria-hidden="true">←</span>
            </a>
          </div>
        </div>
      </header>

      {/* المساحة الثابتة المتحركة (Sticky Stage) على نمط الفيديو */}
      <section className="sticky top-[57px] z-20 border-b border-[#231F20]/10 bg-[#F5F2EC]/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-6 lg:min-h-[calc(100vh-64px)] lg:grid-cols-12 lg:py-8">
          {/* العمود الأيمن: العنوان الكبير ورقم المرحلة */}
          <div className="space-y-4 lg:col-span-4">
            <p className="text-xs font-bold tracking-wide text-[#9A702B]">{current.eyebrow}</p>
            <h1 className="text-3xl font-black leading-[1.08] tracking-tight text-[#231F20] sm:text-5xl">
              {current.title}
            </h1>
            <div className="pt-2">
              <span className="font-mono text-5xl font-bold tracking-tighter text-[#231F20] sm:text-6xl">
                {current.number}
              </span>
            </div>
          </div>

          {/* العمود الأوسط: المشهد البصري لقرية ذي عين مع حركة انسيابية */}
          <div className="flex items-center justify-center lg:col-span-5">
            <div className="relative h-64 w-full max-w-md overflow-hidden rounded-3xl border border-[#231F20]/15 bg-[#EAE4D9] shadow-xl sm:h-80">
              <img
                src={DHEE_AIN_IMAGE}
                alt="قرية ذي عين الأثرية في منطقة الباحة"
                className="h-full w-full object-cover transition-all duration-700 ease-out"
                style={{
                  transform: `scale(${current.visualScale}) translateY(${current.visualShiftY}px)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-colors duration-700"
                style={{ backgroundColor: current.visualOverlayTint }}
              />
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-2xl bg-[#231F20]/80 px-3.5 py-2 text-[11px] text-[#FAF8F5] backdrop-blur-md">
                <span className="font-semibold">{current.badgeText}</span>
                <span className="font-mono text-[#E5C17B]">STAGE {current.number}/06</span>
              </div>
            </div>
          </div>

          {/* العمود الأيسر: الوصف المختصر وزر الإجراء */}
          <div className="space-y-4 lg:col-span-3">
            <p className="text-sm leading-relaxed text-[#231F20]/80">{current.description}</p>
            <div className="flex items-center gap-3">
              <a
                href={portalHref}
                onClick={handlePortalNavigation}
                className="inline-flex items-center gap-2 rounded-full bg-[#231F20] px-5 py-2.5 text-xs font-bold text-[#FAF8F5] shadow transition hover:bg-[#A32B38]"
              >
                <span>{current.ctaLabel}</span>
                <span aria-hidden="true">←</span>
              </a>
              <button
                type="button"
                onClick={() => selectStage((activeStage + 1) % STAGES.length)}
                className="rounded-full border border-[#231F20]/25 px-4 py-2.5 text-xs font-bold text-[#231F20] transition hover:bg-[#231F20]/5"
              >
                المرحلة التالية
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* نقاط التمرير المرحلية لتحريك المشهد مع السحب والتمرير */}
      <div className="mx-auto max-w-7xl px-5 py-6">
        <div className="space-y-4">
          {STAGES.map((stage, idx) => {
            const isCurrent = idx === activeStage;
            return (
              <div
                key={stage.number}
                data-stage-index={idx}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                onClick={() => selectStage(idx)}
                className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 transition ${
                  isCurrent
                    ? 'border-[#231F20] bg-[#EAE4D9] shadow-sm'
                    : 'border-[#231F20]/10 bg-[#FAF8F5] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-[#9A702B]">
                    {stage.number}
                  </span>
                  <span className="text-sm font-bold text-[#231F20]">{stage.title}</span>
                </div>
                <span className="text-xs text-[#231F20]/70">{stage.eyebrow}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* مؤشر المراحل الجانبي المشابه للفيديو (يتبدل بين داكن وفاتح) */}
      <aside
        aria-label="مؤشر المراحل"
        className={`fixed top-1/2 left-3 z-30 flex -translate-y-1/2 flex-col items-center gap-2 rounded-full px-2 py-3 shadow-md transition-colors duration-300 ${
          current.darkRail
            ? 'bg-[#231F20] text-[#FAF8F5]'
            : 'border border-[#231F20]/15 bg-[#FAF8F5]/95 text-[#231F20]'
        }`}
      >
        {STAGES.map((stage, idx) => {
          const active = idx === activeStage;
          return (
            <button
              key={stage.number}
              type="button"
              onClick={() => selectStage(idx)}
              title={`${stage.number} - ${stage.title}`}
              className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold transition ${
                active
                  ? 'scale-110 bg-[#A32B38] text-[#FAF8F5]'
                  : 'opacity-65 hover:opacity-100'
              }`}
            >
              {stage.number}
            </button>
          );
        })}
      </aside>
    </div>
  );
}
