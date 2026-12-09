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
