"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = { id: string; image: string; alt: string; href: string };

export function HomeCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % slides.length), 6000);
    return () => window.clearInterval(t);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;
  const s = slides[i] ?? slides[0];

  return (
    <section id="beranda" className="bg-transparent px-4 pb-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div
          className="relative aspect-[1440/470] overflow-hidden rounded-2xl bg-[#08152D] shadow-[0_14px_38px_rgba(12,35,77,.14)] sm:rounded-[1.6rem]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Link key={s.id} href={s.href} className="relative block h-full w-full">
            <Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" />
          </Link>
          <button type="button" onClick={() => setI((c) => (c + slides.length - 1) % slides.length)} aria-label="Banner sebelumnya" className="absolute left-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#07152B]/65 text-2xl leading-none text-white shadow-lg backdrop-blur transition hover:scale-105 sm:left-4 sm:h-11 sm:w-11">‹</button>
          <button type="button" onClick={() => setI((c) => (c + 1) % slides.length)} aria-label="Banner berikutnya" className="absolute right-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#07152B]/65 text-2xl leading-none text-white shadow-lg backdrop-blur transition hover:scale-105 sm:right-4 sm:h-11 sm:w-11">›</button>
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#08152D]/55 px-3 py-2 backdrop-blur-md">
            {slides.map((b, idx) => (
              <button key={b.id} type="button" aria-label={`Pilih slide ${idx + 1}`} onClick={() => setI(idx)} className={`h-2.5 rounded-full transition-all ${idx === i ? "w-8 bg-[#28B8F2]" : "w-2.5 bg-white/55 hover:bg-white"}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}