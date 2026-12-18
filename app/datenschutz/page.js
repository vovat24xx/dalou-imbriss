import { getSettings } from '../../lib/supabase';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Datenschutz | Dalou Pizza & Döner' };
export default async function Page() {
  const cfg = await getSettings();
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <a href="/" className="text-sm text-white/60">← Zur Startseite</a>
      <h1 className="mt-6 font-serif text-4xl font-semibold">Datenschutz</h1>
      <p className="mt-6 whitespace-pre-line leading-relaxed text-white/80">{cfg.datenschutz}</p>
    </main>
  );
}
