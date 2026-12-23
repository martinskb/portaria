**English** | [Português](README.pt-BR.md)

# Portaria: package tracking for a condominium front desk

A PWA for a condominium's front desk: the doorman records an arriving package with a photo and marks it as picked up. Works on phone and PC. Vite + React + TypeScript + Supabase, deployed on Cloudflare Pages. The interface is in Portuguese.

> Demo project. Data protection rules in [LGPD.md](LGPD.md) (LGPD is Brazil's data protection law).

## How it works
- **Doorman:** records a package (photo, apartment, name, carrier, note) and marks pickup. Cannot edit or delete anything.
- **Admin:** sees everything, deletes, creates doorman accounts and downloads a spreadsheet of the last 30 days.
- Picked-up packages are deleted automatically (photo and record) 30 days after pickup; pending ones stay until picked up.
- Sign-in with username and password (the app completes the email with the domain set in `src/lib/config.ts`).

## Set up from scratch
1. Create a project on [Supabase](https://supabase.com).
2. In the **SQL Editor**, run `supabase/schema.sql`. It creates the tables, permissions (RLS), the `dar_baixa` (mark pickup) function and the private photo bucket.
3. In **Authentication → Users**, create the admin account (`user@domain`, with the same domain as `src/lib/config.ts`), checking *Auto Confirm*.
4. Run `supabase/seed.sql` to create the condominium and the test admin and doorman profiles. Adjust the emails inside it to the users you created.
5. **Creating doormen from the app:** deploy `supabase/functions/criar-usuario/index.ts` under *Edge Functions* with **Verify JWT off** (it checks by itself who is calling and whether they are an admin).
6. **Automatic cleanup (optional, but recommended):** store `project_url` and `service_key` in the Vault and run `supabase/limpeza.sql` (instructions at the top of the file).
7. Copy `.env.example` to `.env.local` and fill in:
   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=anon/publishable key
   ```
   Use only the **anon/publishable** key. Never put the `service_role` key here.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Security checklist (do this before giving anyone access)
- [ ] **Authentication → Policies:** minimum password length of 8+ and leaked-password protection on. Test accounts with strong passwords, deleted afterwards.
- [ ] **Keys:** only the anon/publishable key in the app. `service_role`/secret stays only in the database Vault (cleanup) and in Edge Functions. None of it in a versioned file: `.env*` is already in `.gitignore`.
- [ ] **Database password** never written in a project file. If it leaks, reset it under *Project Settings → Database*.
- [ ] **Photos:** `schema.sql` already creates the private bucket, JPEG only, up to 3 MB.
- [ ] **30-day automatic cleanup** on (`limpeza.sql`) and checked the next day.
- [ ] **Headers/CSP** (`public/_headers`) with no blocks in the console after deploy.
- [ ] **Dependencies:** clean `npm audit` before each deploy (`package.json` pins `glob` and `minimatch` to fixed versions via `overrides`).
- [ ] **LGPD:** notice at the front desk, maximum period for pending packages and a routine for resident requests, as in [LGPD.md](LGPD.md).

## Deploy to Cloudflare Pages
*Workers & Pages → Create → Pages → Connect to Git*, choose this repository:
- Build command: `npm run build`
- Output directory: `dist`
- **Build** variables (not only runtime): `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without them the app shows "Configuração ausente" (missing configuration).
- If the project is a Worker (workers.dev), `wrangler.jsonc` already points to `dist` and handles the app's route fallback (SPA). The `name.account.workers.dev` address uses the account's subdomain; for your own address, use a custom domain.

Security headers are in `public/_headers`. After the first deploy, open the app and check the browser console for CSP blocks. The camera requires HTTPS (Cloudflare provides it).

## Moving to another database/condominium
Create a new Supabase project and repeat the steps above. The files in `supabase/migracoes/` are only for databases created with older versions of the schema.

## Structure
- `src/`: React app (`pages/`, `lib/`).
- `supabase/`: `schema.sql`, `seed.sql`, `limpeza.sql`, `functions/criar-usuario`, `migracoes/`.
- `public/`: PWA icons and `_headers`.
