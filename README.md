# KisanMitra.store

AMRIT-HIVE research storefront built with Preact and Vite.

## Run locally

Use Node.js 22.12 or later.

```sh
npm install
npm run dev
```

Run `npm run build` to generate `dist/`. Serve that directory with a static web host. The archive includes a built copy.

Replace the product and experiment images in `public/images/` using their existing filenames and rebuild.

The English/Odia preference and launch countdown are stored in the browser. The countdown starts on the first visit. Both material calculators use the student project estimates in the brief, scaled by acres or by the number of 18-pod boxes.

## Supabase content and admin

1. For local development, copy `.env.example` to `.env.local` and fill in the project URL and publishable key. Production builds use the public KisanMitra project settings in `.env.production`. The deployment environment can override those values. The optional `VITE_SUPABASE_ANON_KEY` supports projects using the legacy public key.
2. In the project's SQL Editor, run [the storefront access migration](supabase/migrations/20261209000000_storefront_access.sql) after creating the tables and storage bucket. This adds the Data API grants and restricts publishing to designated admins.
3. In Supabase **Authentication → Users**, choose or create the admin account. In SQL Editor, run the following with that user's UUID from the dashboard.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || '{"kisanmitra_admin": true}'::jsonb
   where id = 'REPLACE_WITH_AUTH_USER_UUID'::uuid;
   ```

4. Open `/admin` and sign in with that account's email and password. Sign out and back in after granting access if the account already has a session.

The public gallery reads active rows when the page loads. The media bucket serves public photos, including any photo whose direct URL someone already has after its story is hidden. Delete the story to remove its uploaded photo.

The public forms write to `waitlist_leads`, `prebook_orders`, and `women_seller_leads`. The hero uses `get_waitlist_count()` for an aggregate count. Supabase should allow visitors to insert leads and run that count, with row reads, status changes, and deletes restricted to designated admins. The **Leads & Orders** tab shows and exports submitted records. The reservation token is displayed on the confirmation screen. Orders can be located in admin by name or phone.

## Voice Sahayak

Put `GEMINI_API_KEY` in the ignored `.env.local`. Run `npm ci` and `npm run dev -- --host 127.0.0.1`. The local Vite middleware sends text and recorded questions to Gemini. The browser only calls `/api/kisan-voice` and uses its microphone on the same local address. The server tries Gemini 2.5 Flash-Lite first and uses Gemini 3.5 Flash-Lite if Google returns a model-not-found response.

Run [supabase_voice_faqs.sql](supabase_voice_faqs.sql) in the project's SQL Editor to seed four FAQ slots and create the public `voice-notes` bucket. Sign in to `/admin` and open **Voice FAQs (Sonakhi MP3)** to edit the answers and preview or publish recordings. The four built-in answers work before setup, with the browser's Listen option where a supported voice is installed.

For Gemini answers, **Listen** generates Odia or English audio on demand through the same server endpoint. The current answer remains visible while audio loads or if it is unavailable. Replay uses the audio already downloaded for that answer. The four instant FAQs continue to use uploaded recordings or the browser's voice.

For production, add `GEMINI_API_KEY` in Supabase **Edge Functions → Secrets** and deploy `kisan-voice` from the repository with `supabase functions deploy kisan-voice --remote=YOUR_PROJECT_REF`. The production frontend uses the project’s function URL by default. Set `VITE_VOICE_API_URL` only when overriding that URL, and set the function's `KISAN_VOICE_ORIGINS` secret for any additional storefront origins. The public function applies per-instance request limits and sends only the visitor’s current question to Gemini. Set the Gemini project's quota for the intended public traffic.
