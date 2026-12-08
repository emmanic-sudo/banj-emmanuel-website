BANJ EMMANUEL — DYNAMIC GAMING WEBSITE STARTER

STACK
- Frontend: HTML/CSS/JavaScript single-page app with multiple hash-routed pages.
- Hosting: Cloudflare Pages free static hosting.
- Database/auth/storage: Supabase free project.
- Admin: Supabase email/password authentication; only signed-in users can publish/manage content.
- Comments: visitors submit a name and comment without registering. New comments are pending until admin approval.

PAGES
Home, About, Gallery, individual photo page, Updates, individual post page, Achievements, Contact, Admin dashboard.

IMPORTANT SECURITY NOTES
1. Supabase anon/publishable key is designed to be used in browser code when Row Level Security is enabled.
2. NEVER put the Supabase service_role/secret key in config.js or any public repository.
3. The SQL policies permit authenticated users to manage content. For owner-only access, disable public signups and create only your own Supabase Auth user. Do not give anyone else an account.
4. Visitor comments are stored as pending and are invisible publicly until approved.
5. Public anonymous inserts can attract spam. Before wide public launch, add Cloudflare Turnstile + a server-side Supabase Edge Function/rate limiting.
6. Public gallery images are publicly viewable. Do not upload private images or sensitive documents.
7. Your WhatsApp number is displayed publicly in the site's contact links.

SETUP
A. Supabase
1. Open your Supabase project and go to SQL Editor.
2. Run the full contents of supabase/schema.sql.
3. Open Project Settings > API (or API Keys) and copy the Project URL and anon/publishable key.
4. Paste both into config.js. Do not use the service_role/secret key.
5. In Authentication settings, disable public signups.
6. In Authentication > Users, create your own admin user with your email/password.

B. Deploy free with Cloudflare Pages
1. Open https://dash.cloudflare.com/ and create a free account.
2. Workers & Pages > Create > Pages > Connect to Git.
3. Select emmanic-sudo/banj-emmanuel-website. Framework preset: None. Build command: leave blank. Build output directory: / (or . depending on the dashboard prompt).
4. Deploy. Cloudflare gives you a *.pages.dev address. Every push to main triggers a new deployment.

C. First admin login
- Open your deployed URL and choose Admin in the footer or visit #/admin.
- Sign in with the owner email/password created in Supabase.
- Upload screenshots, create updates, add achievements, moderate comments and delete content.

D. Google
- Once deployed, add the exact public site URL to Google Search Console and request indexing.
- Google may take time to crawl and index the site. Search placement and a Knowledge Panel are not guaranteed.

CURRENT KNOWN LIMITATIONS
- Hash-based client-side routes are used for static hosting.
- No live visitor count or likes yet.
- Add anti-spam verification/rate limiting before a large public launch.
- Keep only your own admin user in Supabase.