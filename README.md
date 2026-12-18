# DALOU IMBISS – Pizza & Döner (Next.js + Supabase)

## Запуск
1. supabase.com → New project. Authentication → Providers → Email: вимкни **Allow new users to sign up**.
2. Authentication → Users → **Add user** (твій e-mail + пароль).
3. У `supabase/schema.sql` заміни `DEINE@EMAIL.DE` на цей e-mail → SQL Editor → виконай весь файл.
4. Settings → API: скопіюй Project URL та anon key у Vercel (Environment Variables) за зразком `.env.example`.
5. Залий папку на GitHub → vercel.com → Import → Deploy.
6. Адмінка: `https://твій-домен/admin`.

Фото закладу, страв і категорій завантажуються тільки через /admin (на сайті немає жодних стокових фото).
Локально: `cp .env.example .env.local && npm install && npm run dev`.
