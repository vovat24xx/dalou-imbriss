import { supabase, getSettings } from '../lib/supabase';
import ScrollTop from '../components/ScrollTop';

export const dynamic = 'force-dynamic';
const eur = (p) => (p == null ? '' : Number(p).toFixed(2).replace('.', ',') + ' €');
const tel = (p) => 'tel:' + (p || '').replace(/[^+\d]/g, '');

export default async function Home() {
  const [c, i, cfg] = await Promise.all([
    supabase.from('categories').select('*').eq('visible', true).order('sort'),
    supabase.from('items').select('*').eq('visible', true).order('sort'),
    getSettings(),
  ]);
  const cats = (c.data || [])
    .map((k) => ({ ...k, items: (i.data || []).filter((x) => x.category_id === k.id) }))
    .filter((k) => k.items.length);
  const route = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`Dalou Pizza & Döner, ${cfg.address || ''}`);
  const embed = 'https://maps.google.com/maps?q=' + encodeURIComponent(cfg.address || '') + '&output=embed';
  const btn = 'inline-flex h-12 items-center justify-center px-6 text-[15px] font-medium transition active:scale-[.98]';

  return (
    <main>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-ink/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <a href="#top" className="font-serif text-2xl font-semibold tracking-wide">DALOU</a>
          <nav className="flex items-center gap-5 text-sm">
            <a href="#speisekarte" className="text-white/80">Speisekarte</a>
            <a href="#kontakt" className="text-white/80">Kontakt</a>
            {cfg.order_url && <a href={cfg.order_url} target="_blank" rel="noopener" className="bg-blood px-3 py-2 font-medium">Bestellen</a>}
          </nav>
        </div>
      </header>

      <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden bg-coal">
        {cfg.hero_image && <img src={cfg.hero_image} alt="DALOU Imbiss in Tegernheim" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink to-transparent" />
        <div className="relative mx-auto w-full max-w-5xl px-4 pb-14 pt-32">
          <p className="mb-3 text-sm tracking-[.25em] text-white/70">DALOU IMBISS</p>
          <h1 className="font-serif text-[2.9rem] font-semibold leading-[1.02] sm:text-7xl">Pizza &amp; Döner</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/80">{cfg.tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#speisekarte" className={`${btn} border border-white/70`}>Speisekarte</a>
            {cfg.order_url && <a href={cfg.order_url} target="_blank" rel="noopener" className={`${btn} bg-blood2`}>Jetzt bestellen</a>}
          </div>
        </div>
      </section>

      <section id="speisekarte" className="mx-auto max-w-5xl px-4 pt-20">
        <h2 className="font-serif text-4xl font-semibold">Speisekarte</h2>
        <div className="no-bar sticky top-14 z-20 -mx-4 mt-6 flex gap-2 overflow-x-auto border-b border-white/10 bg-ink/95 px-4 py-3 backdrop-blur">
          {cats.map((k) => (
            <a key={k.id} href={`#k-${k.id}`} className="shrink-0 border border-white/20 px-4 py-2 text-sm">{k.name}</a>
          ))}
        </div>
        {cats.length === 0 && <p className="py-16 text-white/60">Die Speisekarte wird gerade aktualisiert.</p>}
        {cats.map((k) => (
          <section key={k.id} id={`k-${k.id}`} className="pt-14">
            {k.photo_url && <img src={k.photo_url} alt={k.name} loading="lazy" className="mb-6 aspect-[16/9] w-full object-cover" />}
            <h3 className="font-serif text-3xl font-semibold">{k.name}</h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {k.items.map((it) => (
                <article key={it.id} className="overflow-hidden bg-coal">
                  <div className="aspect-[4/3] w-full bg-ash">
                    {it.photo_url ? (
                      <img src={it.photo_url} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-serif text-3xl tracking-widest text-white/10">DALOU</div>
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-4 p-4">
                    <div>
                      <h4 className="font-serif text-xl font-semibold leading-snug">{it.name}</h4>
                      {it.description && <p className="mt-1 text-sm leading-relaxed text-white/65">{it.description}</p>}
                    </div>
                    <p className="shrink-0 pt-0.5 font-semibold text-white">{eur(it.price)}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </section>

      <section id="kontakt" className="mx-auto max-w-5xl px-4 py-24">
        <h2 className="font-serif text-4xl font-semibold">Besuchen Sie uns</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div className="space-y-6">
            <div><h3 className="font-serif text-xl">Adresse</h3><p className="mt-1 text-white/70">Dalou Pizza &amp; Döner<br />{cfg.address}</p></div>
            <div><h3 className="font-serif text-xl">Öffnungszeiten</h3><p className="mt-1 whitespace-pre-line text-white/70">{cfg.hours}</p></div>
            <div className="flex flex-col gap-3">
              {cfg.phone && <a href={tel(cfg.phone)} className={`${btn} border border-white/70`}>Anrufen · {cfg.phone}</a>}
              <a href={route} target="_blank" rel="noopener" className={`${btn} border border-white/70`}>Route planen</a>
              {cfg.order_url && <a href={cfg.order_url} target="_blank" rel="noopener" className={`${btn} bg-blood2`}>Online bestellen</a>}
            </div>
          </div>
          <iframe title="Karte" src={embed} loading="lazy" className="h-72 w-full border-0 grayscale sm:h-full" />
        </div>
      </section>

      <footer className="border-t border-white/10 px-4 py-8 pb-24 text-center text-sm text-white/50">
        © {new Date().getFullYear()} Dalou Pizza &amp; Döner · <a href="/impressum" className="underline">Impressum</a> · <a href="/datenschutz" className="underline">Datenschutz</a>
      </footer>
      <ScrollTop phone={cfg.phone} />
    </main>
  );
}
