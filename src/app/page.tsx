'use client';

import React from 'react';
import { HeroSection, MarqueeStrip, StatsSection, ParallaxGallerySection, ClosingCtaSection } from '@/components/heritage/landing-sections';
import { HorizontalFeaturesSection } from '@/components/heritage/horizontal-features';
import { Reveal } from '@/components/heritage/motion';

export default function HomePage() {
  const enterWorkspace = () => { window.location.href = '/dashboard'; };
  return (
    <main className="bg-[#161314]">
      <HeroSection onEnterPortal={enterWorkspace} />
      <MarqueeStrip />
      <StatsSection />
      <HorizontalFeaturesSection />
      <ParallaxGallerySection />
      <ClosingCtaSection onEnterPortal={enterWorkspace} />
      <footer className="border-t border-[#3A3234] bg-[#231F20] px-6 py-10 text-center sm:px-10" dir="rtl">
        <Reveal>
          <span className="text-sm font-extrabold text-[#FAF8F5]">أثَرْ</span>
          <span className="mx-2 font-mono text-[10px] tracking-widest text-[#C89D54]">ATHAR</span>
          <p className="mt-2 text-xs text-[#B8AFA3]">منصة صون ورقمنة التراث • الباحة وذي عين</p>
        </Reveal>
      </footer>
    </main>
  );
}
