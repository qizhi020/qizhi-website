'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BannerSlide } from '@/lib/config';
import { cn } from '@/lib/utils';

interface BannerCarouselProps {
  slides: BannerSlide[];
  interval?: number;
}

/** 首页大幅轮播 Banner：自动播放 + 交叉淡入淡出 + 箭头/圆点切换 */
export function BannerCarousel({ slides, interval = 5000 }: BannerCarouselProps) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback(
    (index: number) => {
      setCurrent((index + slides.length) % slides.length);
    },
    [slides.length],
  );

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
    }, interval);
  }, [interval, slides.length]);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resetTimer]);

  const handleManual = (index: number) => {
    go(index);
    resetTimer();
  };

  return (
    <section
      className="relative h-[380px] w-full overflow-hidden sm:h-[460px] lg:h-[560px]"
      aria-label="公益主张轮播"
    >
      {slides.map((slide, index) => (
        <div
          key={slide.image}
          className={cn(
            'absolute inset-0 transition-opacity duration-700 ease-out',
            index === current ? 'z-10 opacity-100' : 'z-0 opacity-0',
          )}
          aria-hidden={index !== current}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover"
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
          {/* 渐变遮罩保证文字可读 */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-7xl px-4 md:px-6">
              <div
                className={cn(
                  'max-w-xl transition-all duration-700 ease-out',
                  index === current
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-6 opacity-0',
                )}
              >
                <h2 className="font-serif text-3xl font-bold leading-snug text-white drop-shadow-md md:text-5xl">
                  {slide.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/90 md:text-lg">
                  {slide.subtitle}
                </p>
                {slide.external ? (
                  <a
                    href={slide.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-clay md:text-base"
                  >
                    {slide.ctaText}
                  </a>
                ) : (
                  <Link
                    href={slide.ctaHref}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-clay md:text-base"
                  >
                    {slide.ctaText}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* 左右箭头 */}
      <button
        type="button"
        onClick={() => handleManual(current - 1)}
        className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors hover:bg-white/40 md:flex"
        aria-label="上一张"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        onClick={() => handleManual(current + 1)}
        className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors hover:bg-white/40 md:flex"
        aria-label="下一张"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* 圆点指示器 */}
      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => handleManual(index)}
            className={cn(
              'h-2.5 rounded-full transition-all duration-300',
              index === current ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80',
            )}
            aria-label={`切换到第 ${index + 1} 张`}
            aria-current={index === current}
          />
        ))}
      </div>
    </section>
  );
}
