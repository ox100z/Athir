'use client';

import React, { useRef, type ReactNode } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxImage({
  src,
  alt,
  strength = 80,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  strength?: number;
  className?: string;
  imgClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.06, 1.14]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ''}`}>
      <motion.img
        src={src}
        alt={alt}
        style={reduce ? undefined : { y, scale }}
        className={`h-full w-full object-cover ${imgClassName ?? ''}`}
      />
    </div>
  );
}

export function CountUpStat({
  value,
  suffix = '',
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.45'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 60, damping: 18 });
  const display = useTransform(smooth, (p) =>
    reduce ? value : Math.round(value * Math.min(1, Math.max(0, p)))
  );

  return (
    <div ref={ref} className="text-center sm:text-right">
      <div className="font-mono text-4xl font-black tracking-tight text-[#FAF8F5] sm:text-5xl">
        <motion.span>{display}</motion.span>
        <span className="text-[#C89D54]">{suffix}</span>
      </div>
      <p className="mt-2 text-xs font-semibold leading-relaxed text-[#B8AFA3]">{label}</p>
    </div>
  );
}
