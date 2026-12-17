'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const FEATURES = [
  {
    number: '01',
    badge: 'SHA-256 REGISTRY',
    title: 'بصمة رقمية لكل أصل',
    description:
      'ربط كل أصل وموقع بسجل موحد وبصمة تشفيرية تتحقق من سلامة البيانات وتمنع التعديل غير المصرّح به.',
    accent: '#C89D54',
    image:
      'https://images.pexels.com/photos/38373920/pexels-photo-38373920.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'فحص نقوش صخرية أثرية',
  },
  {
    number: '02',
    badge: 'IOT TELEMETRY',
    title: 'رصد لحظي للموقع',
    description:
      'متابعة مستمرة للرطوبة والحرارة والاهتزازات حول الأبنية الحجرية والمدرجات الجبلية لضمان استقرارها.',
    accent: '#8DAD73',
    image:
      'https://images.pexels.com/photos/35095036/pexels-photo-35095036.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'زخارف خشبية معمارية تقليدية',
  },
  {
    number: '03',
    badge: 'AUTOMATED ALERTING',
    title: 'تجاوز الحد يطلق الإنذار',
    description:
      'توليد تنبيه تلقائي فوري عند رصد أي قراءة تتجاوز الحدود المحددة لتوجيه فرق المتابعة دون تأخير.',
    accent: '#A32B38',
    image:
      'https://images.pexels.com/photos/15612135/pexels-photo-15612135.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'مبانٍ أثرية عند سفح جبال صخرية',
  },
  {
    number: '04',
    badge: 'RBAC + AUDIT CHAIN',
    title: 'صلاحيات وسجل مُحصّن',
    description:
      'فصل منضبط بين الأدوار وسلسلة تجزئة مترابطة تتيح فحص سلامة السجلات في أي وقت بكشف التلاعب الفوري.',
    accent: '#E5C17B',
    image:
      'https://images.pexels.com/photos/18682573/pexels-photo-18682573.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'واجهة أثرية منحوتة ضخمة',
  },
];

export function HorizontalFeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const trackX = useTransform(scrollYProgress, [0, 1], ['0%', '-72%']);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative h-[420vh] bg-[#F5F2EC]"
      dir="rtl"
    >
      <div className={`sticky top-0 flex h-screen flex-col justify-center overscroll-contain ${reduce ? 'overflow-x-auto' : 'overflow-hidden'}`}>
        <div className="mx-auto w-full max-w-7xl px-6 pt-20 sm:px-10">
          <p className="font-mono text-xs font-bold tracking-widest text-[#9A702B]">
            THE ATHAR SYSTEM
          </p>
          <h2 className="mt-2 text-3xl font-black leading-tight text-[#231F20] sm:text-5xl">
            أربع منظومات. حماية واحدة.
          </h2>
        </div>

        <motion.div
          style={reduce ? { x: 0 } : { x: trackX }}
          aria-label="منظومات منصة أثَرْ"
          className="mt-10 flex min-w-max transform-gpu gap-6 px-6 sm:px-10 will-change-transform"
        >
          {FEATURES.map((feature) => (
            <article
              key={feature.number}
              className="group relative flex h-[54vh] w-[82vw] max-w-[420px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-[#231F20] shadow-xl transition-transform duration-500 hover:-translate-y-2 sm:h-[56vh] sm:w-[46vw]"
            >
              <div className="relative h-1/2 overflow-hidden">
                <img
                  src={feature.image}
                  alt={feature.alt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  className="absolute inset-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-40"
                  style={{ backgroundColor: `${feature.accent}40` }}
                />
                <span
                  className="absolute right-4 top-4 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-widest text-[#161314]"
                  style={{ backgroundColor: feature.accent }}
                >
                  {feature.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-end p-6">
                <span className="font-mono text-4xl font-black text-[#3A3234] transition-colors duration-500 group-hover:text-[#C89D54]">
                  {feature.number}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-[#FAF8F5]">{feature.title}</h3>
                <p className="mt-2 text-xs leading-[1.8] text-[#B8AFA3]">{feature.description}</p>
              </div>
            </article>
          ))}
        </motion.div>

        <div className="mx-auto mt-10 w-full max-w-7xl px-6 sm:px-10">
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#231F20]/10">
            <motion.div
              style={{ scaleX: reduce ? undefined : scrollYProgress }}
              className="h-full origin-right bg-[#231F20]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
