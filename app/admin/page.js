'use client';
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

const inp = 'w-full rounded-lg bg-ash px-3 py-3 text-base outline-none focus:ring-2 focus:ring-blood2';
const btn = 'rounded-lg px-4 py-3 text-sm font-medium active:scale-95 transition';

async function shrink(file, max = 1600) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
}
async function upload(file) {
  const blob = await shrink(file);
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return supabase.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

function Photo({ url, onFile, wide }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`relative block cursor-pointer overflow-hidden rounded-lg bg-ash ${wide ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
      {url && <img src={url} alt="" className="h-full w-full object-cover" />}
      <span className="absolute inset-x-0 bottom-0 bg-black/70 py-2 text-center text-sm">{busy ? 'Завантажується…' : url ? 'Змінити фото' : 'Завантажити фото'}</span>
      <input type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files[0]; if (!f) return;
        setBusy(true);
        try { await onFile(f); } catch (err) { alert('Помилка завантаження: ' + err.message); }
        setBusy(false); e.target.value = '';
      }} />
    </label>
  );
}

function Login() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  const go = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) setErr('Невірний e-mail або пароль');
  };
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 px-4">
      <h1 className="mb-2 font-serif text-3xl">DALOU · Адмін</h1>
      <input className={inp} type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={inp} type="password" placeholder="Пароль" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />
      {err && <p className="text-sm text-red-400">{err}</p>}
      <button className={`${btn} bg-blood2`} onClick={go}>Увійти</button>
    </main>
  );
}

function Panel() {
  const [ok, setOk] = useState(null);
  const [tab, setTab] = useState('items');
  const [cats, setCats] = useState([]); const [items, setItems] = useState([]); const [cfg, setCfg] = useState({});
  const [cat, setCat] = useState(null); const [msg, setMsg] = useState('');
  const toast = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2200); };
  const fail = (r) => (r.error ? (alert('Помилка: ' + r.error.message), true) : false);

  const load = useCallback(async () => {
    const [a, b, c] = await Promise.all([
      supabase.from('categories').select('*').order('sort'),
      supabase.from('items').select('*').order('sort'),
      supabase.from('settings').select('*'),
    ]);
    setCats(a.data || []); setItems(b.data || []);
    setCfg(Object.fromEntries((c.data || []).map((r) => [r.key, r.value])));
  }, []);
  useEffect(() => { supabase.rpc('is_admin').then(({ data }) => { setOk(!!data); if (data) load(); }); }, [load]);
  useEffect(() => { if (!cat && cats[0]) setCat(cats[0].id); }, [cats, cat]);

  const patch = (setter) => (id, p) => setter((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const patchItem = patch(setItems), patchCat = patch(setCats);

  const saveItem = async (it) => {
    const price = String(it.price ?? '').trim() === '' ? null : parseFloat(String(it.price).replace(',', '.'));
    const r = await supabase.from('items').update({ name: it.name, description: it.description, price, visible: it.visible, category_id: it.category_id }).eq('id', it.id);
    if (!fail(r)) toast('Збережено ✓');
  };
  const move = async (list, i, d, table) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const a = [...list]; [a[i], a[j]] = [a[j], a[i]];
    await Promise.all(a.map((x, k) => supabase.from(table).update({ sort: k }).eq('id', x.id)));
    load();
  };
  const del = async (table, id, text) => {
    if (!confirm(text)) return;
    if (!fail(await supabase.from(table).delete().eq('id', id))) { toast('Видалено'); load(); }
  };
  const addItem = async () => {
    const mine = items.filter((x) => x.category_id === cat);
    const r = await supabase.from('items').insert({ category_id: cat, name: 'Нова страва', sort: mine.length, visible: false });
    if (!fail(r)) load();
  };
  const addCat = async () => {
    const name = prompt('Назва нової категорії:'); if (!name) return;
    if (!fail(await supabase.from('categories').insert({ name, sort: cats.length }))) load();
  };
  const saveCfg = async (keys) => {
    const r = await supabase.from('settings').upsert(keys.map((key) => ({ key, value: cfg[key] ?? '' })));
    if (!fail(r)) toast('Збережено ✓');
  };

  if (ok === null) return null;
  if (!ok) return <main className="p-6"><p>Цей акаунт не має доступу до адмінпанелі.</p><button className={`${btn} mt-4 bg-ash`} onClick={() => supabase.auth.signOut()}>Вийти</button></main>;

  const list = items.filter((x) => x.category_id === cat);
  const tabs = [['items', 'Страви'], ['cats', 'Категорії'], ['site', 'Сайт']];
  return (
    <main className="mx-auto max-w-2xl px-4 pb-24">
      <div className="sticky top-0 z-10 -mx-4 bg-ink px-4 py-3">
        <div className="flex items-center justify-between"><span className="font-serif text-2xl">DALOU · Адмін</span>
          <div className="flex gap-2"><a href="/" target="_blank" className={`${btn} bg-ash`}>Сайт</a><button className={`${btn} bg-ash`} onClick={() => supabase.auth.signOut()}>Вийти</button></div></div>
        <div className="mt-3 grid grid-cols-3 gap-2">{tabs.map(([k, n]) => <button key={k} onClick={() => setTab(k)} className={`${btn} ${tab === k ? 'bg-blood2' : 'bg-ash'}`}>{n}</button>)}</div>
      </div>
      {msg && <div className="fixed inset-x-0 top-20 z-20 mx-auto w-fit rounded-full bg-green-700 px-5 py-2 text-sm">{msg}</div>}

      {tab === 'items' && <div className="space-y-4 pt-3">
        <select className={inp} value={cat || ''} onChange={(e) => setCat(e.target.value)}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}{c.visible ? '' : ' (прихована)'}</option>)}</select>
        <button className={`${btn} w-full bg-blood2`} onClick={addItem}>+ Додати страву</button>
        {list.map((it, i) => (
          <div key={it.id} className={`space-y-3 rounded-xl bg-coal p-3 ${it.visible ? '' : 'opacity-60'}`}>
            <Photo url={it.photo_url} onFile={async (f) => { const u = await upload(f); if (!fail(await supabase.from('items').update({ photo_url: u }).eq('id', it.id))) { patchItem(it.id, { photo_url: u }); toast('Фото збережено ✓'); } }} />
            <input className={inp} placeholder="Назва" value={it.name} onChange={(e) => patchItem(it.id, { name: e.target.value })} />
            <textarea className={inp} rows={2} placeholder="Опис" value={it.description || ''} onChange={(e) => patchItem(it.id, { description: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inp} inputMode="decimal" placeholder="Ціна, € (напр. 7,80)" value={it.price ?? ''} onChange={(e) => patchItem(it.id, { price: e.target.value })} />
              <select className={inp} value={it.category_id} onChange={(e) => patchItem(it.id, { category_id: e.target.value })}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </div>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={it.visible} onChange={(e) => patchItem(it.id, { visible: e.target.checked })} />Показувати на сайті</label>
            <div className="flex flex-wrap gap-2">
              <button className={`${btn} flex-1 bg-green-700`} onClick={() => saveItem(it)}>Зберегти</button>
              <button className={`${btn} bg-ash`} onClick={() => move(list, i, -1, 'items')}>↑</button>
              <button className={`${btn} bg-ash`} onClick={() => move(list, i, 1, 'items')}>↓</button>
              <button className={`${btn} bg-ash text-red-400`} onClick={() => del('items', it.id, `Видалити «${it.name}»?`)}>Видалити</button>
            </div>
          </div>
        ))}
      </div>}

      {tab === 'cats' && <div className="space-y-4 pt-3">
        <button className={`${btn} w-full bg-blood2`} onClick={addCat}>+ Нова категорія</button>
        {cats.map((c, i) => (
          <div key={c.id} className={`space-y-3 rounded-xl bg-coal p-3 ${c.visible ? '' : 'opacity-60'}`}>
            <Photo wide url={c.photo_url} onFile={async (f) => { const u = await upload(f); if (!fail(await supabase.from('categories').update({ photo_url: u }).eq('id', c.id))) { patchCat(c.id, { photo_url: u }); toast('Фото збережено ✓'); } }} />
            <input className={inp} value={c.name} onChange={(e) => patchCat(c.id, { name: e.target.value })} />
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={c.visible} onChange={(e) => patchCat(c.id, { visible: e.target.checked })} />Показувати на сайті</label>
            <div className="flex flex-wrap gap-2">
              <button className={`${btn} flex-1 bg-green-700`} onClick={async () => { if (!fail(await supabase.from('categories').update({ name: c.name, visible: c.visible }).eq('id', c.id))) toast('Збережено ✓'); }}>Зберегти</button>
              <button className={`${btn} bg-ash`} onClick={() => move(cats, i, -1, 'categories')}>↑</button>
              <button className={`${btn} bg-ash`} onClick={() => move(cats, i, 1, 'categories')}>↓</button>
              <button className={`${btn} bg-ash text-red-400`} onClick={() => del('categories', c.id, `Видалити категорію «${c.name}» разом з усіма стравами?`)}>Видалити</button>
            </div>
          </div>
        ))}
      </div>}

      {tab === 'site' && <div className="space-y-4 pt-3">
        <p className="text-sm text-white/60">Головна фотографія (перший екран)</p>
        <Photo wide url={cfg.hero_image} onFile={async (f) => { const u = await upload(f); if (!fail(await supabase.from('settings').upsert({ key: 'hero_image', value: u }))) { setCfg({ ...cfg, hero_image: u }); toast('Фото збережено ✓'); } }} />
        {[['tagline', 'Короткий текст (німецькою)', 3], ['phone', 'Телефон', 1], ['address', 'Адреса', 1], ['hours', 'Години роботи', 3], ['order_url', 'Посилання на онлайн-замовлення', 1], ['impressum', 'Impressum', 6], ['datenschutz', 'Datenschutz', 6]].map(([k, l, r]) => (
          <label key={k} className="block text-sm text-white/60">{l}
            {r === 1 ? <input className={`${inp} mt-1 text-white`} value={cfg[k] || ''} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value })} />
              : <textarea className={`${inp} mt-1 text-white`} rows={r} value={cfg[k] || ''} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value })} />}
          </label>))}
        <button className={`${btn} w-full bg-green-700`} onClick={() => saveCfg(['tagline', 'phone', 'address', 'hours', 'order_url', 'impressum', 'datenschutz'])}>Зберегти</button>
      </div>}
    </main>
  );
}

export default function Admin() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined) return null;
  return session ? <Panel /> : <Login />;
}
