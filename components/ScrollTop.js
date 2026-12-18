'use client';
import { useEffect, useState } from 'react';

export default function ScrollTop({ phone }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 700);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3">
      {show && (
        <button aria-label="Nach oben" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="h-12 w-12 rounded-full border border-white/20 bg-ink/90 text-xl backdrop-blur">↑</button>
      )}
      {phone && (
        <a aria-label="Anrufen" href={`tel:${phone.replace(/[^+\d]/g, '')}`}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-blood2 shadow-lg active:scale-95 transition-transform">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
        </a>
      )}
    </div>
  );
}
