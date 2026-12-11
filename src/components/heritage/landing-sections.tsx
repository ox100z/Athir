'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { ParallaxImage, Reveal, CountUpStat } from './motion';

const HERO_IMAGE =
  'https://images.pexels.com/photos/32556089/pexels-photo-32556089.jpeg?auto=compress&cs=tinysrgb&w=1920';

export function HeroSection({ onEnterPortal }: { onEnterPortal: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });
  const bgY = useTransform(smooth, [0, 1], ['0%', '24%']);
  const bgScale = useTransform(smooth, [0, 1], [1, 1.12]);
  const contentY = useTransform(smooth, [0, 1], [0, 90]);
  const contentOpacity = useTransform(smooth, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden" dir="rtl">
      <motion.div
        className="absolute inset-0"
        style={reduce ? undefined : { y: bgY, scale: bgScale }}
      >
        <img
          src={HERO_IMAGE}
          alt="قرية ذي عين الأثرية في الباحة"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#161314]/70 via-[#161314]/45 to-[#161314]" />
        <div className="absolute inset-0 bg-gradient-to-l from-[#161314]/60 via-transparent to-[#161314]/30" />
      </motion.div>

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex h-full flex-col items-start justify-end px-6 pb-20 sm:px-10 lg:px-16"
      >
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C89D54]/40 bg-[#161314]/60 px-4 py-1.5 text-[11px] font-bold tracking-wide text-[#E5C17B] backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8DAD73]" />
            منصة أثَرْ • الباحة وذي عين
          </span>

          <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight text-[#FAF8F5] sm:text-7xl lg:text-8xl">
            نصون الماضي
            <br />
            <span className="text-[#C89D54]">بتقنية الحاضر.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-[1.8] text-[#D6CEC2] sm:text-base">
            منظومة متكاملة لرقمنة الآثار وحمايتها تقنياً: بصمة تشفيرية لكل أصل، مراقبة حساسات
            لحظية، وسجل تدقيق غير قابل للتلاعب.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEnterPortal}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#C89D54] px-7 py-3.5 text-sm font-extrabold text-[#231F20] transition-transform duration-300 hover:scale-[1.03] active:scale-95"
            >
              <span className="relative z-10">دخول المنصة</span>
              <span aria-hidden="true" className="relative z-10 transition-transform duration-300 group-hover:-translate-x-1">
                ←
              </span>
            </button>
            <a
              href="#features"
              className="rounded-full border border-[#FAF8F5]/25 px-7 py-3.5 text-sm font-bold text-[#FAF8F5] backdrop-blur-sm transition hover:border-[#C89D54] hover:text-[#E5C17B]"
            >
              استكشف المنظومة
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        style={{ opacity: contentOpacity }}
        className="absolute bottom-6 right-1/2 z-10 translate-x-1/2"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="flex h-9 w-5 items-start justify-center rounded-full border border-[#FAF8F5]/40 p-1"
        >
          <span className="h-2 w-1 rounded-full bg-[#E5C17B]" />
        </motion.div>
      </motion.div>
    </section>
  );
}

export function MarqueeStrip() {
  const items = [
    'بصمة SHA-256 لكل أصل',
    'مراقبة لحظية بالحساسات',
    'تنبيهات تلقائية فورية',
    'سجل تدقيق مترابط',
    'صلاحيات دقيقة RBAC',
    'رقمنة ثلاثية الأبعاد',
  ];
  const doubled = [...items, ...items];

  return (
    <div
      dir="ltr"
      className="relative overflow-hidden border-y border-[#3A3234] bg-[#231F20] py-4"
    >
      <div className="athar-marquee-track flex w-max items-center gap-10 pl-10">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span dir="rtl" className="text-sm font-bold text-[#D6CEC2]">
              {item}
            </span>
            <span className="font-mono text-xs text-[#C89D54]">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const STATS = [
  { value: 2, suffix: '', label: 'مواقع تراثية تحت الرصد' },
  { value: 256, suffix: '-bit', label: 'بصمة تشفيرية لكل أصل موثّق' },
  { value: 24, suffix: '/7', label: 'مراقبة حساسات مستمرة دون انقطاع' },
  { value: 100, suffix: '%', label: 'سلامة سلسلة التدقيق قابلة للفحص' },
];

export function StatsSection() {
  return (
    <section className="relative bg-[#161314] px-6 py-20 sm:px-10 lg:px-16" dir="rtl">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08}>
            <CountUpStat {...stat} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const PARALLAX_SPOTS = [
  {
    title: 'الحِجْر (مدائن صالح)',
    caption: 'واجهات نبطية منحوتة تحت المراقبة البيئية والاهتزازية',
    image:
      'https://images.pexels.com/photos/18765298/pexels-photo-18765298.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'واجهة قبر منحوت في الصخر',
  },
  {
    title: 'جدة التاريخية (البلد)',
    caption: 'رواشين خشبية وعناصر معمارية ساحلية بضبط دقيق للرطوبة',
    image:
      'https://images.pexels.com/photos/28506301/pexels-photo-28506301.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'عمارة جدة التاريخية التقليدية',
  },
  {
    title: 'قرية ذي عين',
    caption: 'بيوت حجرية ومدرجات جبلية موثّقة رقمياً بالكامل',
    image:
      'https://images.pexels.com/photos/30803031/pexels-photo-30803031.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'مدرجات قرية جبلية حجرية',
  },
];

export function ParallaxGallerySection() {
  return (
    <section className="relative bg-[#161314] px-6 pb-24 pt-8 sm:px-10 lg:px-16" dir="rtl">
      <div className="mx-auto max-w-6xl space-y-20">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-widest text-[#C89D54]">
              SITES UNDER PROTECTION
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-[#FAF8F5] sm:text-5xl">
              مواقع حقيقية. حماية حقيقية.
            </h2>
          </div>
        </Reveal>

        {PARALLAX_SPOTS.map((spot, i) => (
          <div
            key={spot.title}
            className={`grid items-center gap-8 lg:grid-cols-12 ${
              i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
            }`}
          >
            <Reveal className="lg:col-span-7" delay={0.05}>
              <ParallaxImage
                src={spot.image}
                alt={spot.alt}
                strength={i === 1 ? 50 : 70}
                className="h-72 rounded-3xl border border-[#3A3234] shadow-2xl sm:h-96"
              />
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.15}>
              <span className="font-mono text-5xl font-bold text-[#3A3234] sm:text-6xl">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#FAF8F5] sm:text-3xl">
                {spot.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.8] text-[#B8AFA3]">{spot.caption}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ClosingCtaSection({ onEnterPortal }: { onEnterPortal: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0.4, 1]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#161314] px-6 py-24 sm:px-10 lg:px-16" dir="rtl">
      <motion.div
        style={reduce ? undefined : { scale, opacity }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] border border-[#3A3234]"
      >
        <img
          src="https://images.pexels.com/photos/18511973/pexels-photo-18511973.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="قلعة حجرية أثرية"
          className="h-[420px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161314] via-[#161314]/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-center sm:p-14">
          <h2 className="text-3xl font-black leading-tight text-[#FAF8F5] sm:text-5xl">
            كل أصل يروي قصة.
            <br />
            <span className="text-[#C89D54]">أثَرْ يحرسها.</span>
          </h2>
          <button
            type="button"
            onClick={onEnterPortal}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C89D54] px-8 py-4 text-sm font-extrabold text-[#231F20] transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <span>ابدأ الآن — دخول المنصة</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
