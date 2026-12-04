# Connect Polifonía to Supabase

The site works immediately in **Preview mode**. Changes in this mode stay in
the current browser's local storage and are not shared with other visitors.
The preview admin is a demonstration, not a protected production account.
Do not use preview mode to collect real membership applications.

## Activate the live service

1. Create or open your Supabase project.
2. Run `schema.sql` in the project's SQL editor. This creates tables, row-level
   permissions, the public gallery bucket and event-capacity protection.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Replit project's
   environment settings. These are the Supabase Project URL and browser-safe
   anon key. Never use the `service_role` key in a `VITE_` variable.
4. Restart the app after setting these build-time variables. For a published
   app, configure them for the production build and republish.
5. In Supabase Auth, create your administrator with email and password.
   Through the trusted dashboard or Admin API, set that user's **app_metadata**
   to `{"role":"admin"}`. User-editable `user_metadata` is not sufficient.
   An already signed-in administrator must sign out and back in to refresh
   the role in their access token.
6. Open `/admin` and sign in. Create live events and upload club photos.
   Local preview data is not automatically imported into the live database.

Public visitors can read events, photos and community messages, and submit
RSVPs, messages and Pending membership applications. Only administrators can
read private RSVP/application details or change club content. Seat counts
are exposed through an aggregate function without exposing attendee details.

The `club-gallery` bucket accepts JPEG, PNG, WebP and GIF files up to 10 MB.
Deleting a database gallery record alone does not remove its Storage file;
use the site's gallery management action to manage uploaded photos.

## Before collecting public submissions

Add a privacy notice appropriate for your club and establish a retention policy.
Public insert permissions intentionally support anonymous visitors. For a
public launch, add server-verified CAPTCHA/rate limits through an Edge
Function if spam protection is needed; browser-only throttles are not a
security boundary. Review Supabase Auth signup settings and keep dashboard
access restricted to trusted club administrators.

## Notes

- Optional verified social links can be provided as `VITE_INSTAGRAM_URL`,
  `VITE_FACEBOOK_URL` and `VITE_TIKTOK_URL` (full HTTPS URLs). Unconfigured
  links are hidden rather than pointing to unrelated profiles.

- Real connection errors are displayed rather than silently switching to demo data.
- Membership confirmation records an application; it does not send email.
- RSVP confirmation reserves a place; it does not send an email ticket.
- Public Voices Wall messages appear immediately and may be removed by administrators.
- Uploaded video is a bundled club asset; the photo bucket does not accept video uploads.
