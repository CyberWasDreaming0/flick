# Feedback
The form (`apps/web/src/components/feedback.tsx`, `lib/feedback.ts`) posts to `/api/feedback/`, a Vercel function in `apps/web/api/feedback.ts`, which passes it to a Discord webhook. The desktop app posts to `https://www.useflick.site/api/feedback/`.

## Turn it on
1. Discord: channel settings > Integrations > Webhooks > New Webhook > Copy Webhook URL. Use a private channel: people's emails arrive there.
2. Vercel: project > Settings > Environment Variables. Name `DISCORD_FEEDBACK_WEBHOOK`, value the copied URL, environment Production. Mark it sensitive.
   To be tagged on each message, also add `DISCORD_FEEDBACK_USER_ID` with your Discord user ID (a number). Both can be kept in `apps/web/.env.local`, which git ignores, and brought in with Vercel's Import .env button.
3. Redeploy. Until then the form says that feedback is not switched on yet, and keeps what was typed.

Never put the URL in the code, in a `NEXT_PUBLIC_` variable or in an issue. Anyone who has it can post to the channel. If it leaks, delete the webhook in Discord and make a new one.

## If you run your own copy
The website form always posts to the site it is on, so it uses your webhook. The desktop app posts to useflick.site: change `APP_URL` in `apps/web/src/lib/feedback.ts` and `connect-src` in `apps/desktop/src-tauri/tauri.conf.json` to your address.

## Limits
- 2,000 characters, 4 files, 4 MB in all (Vercel accepts 4.5 MB). Pictures are redrawn in the browser to fit. PDFs and text files are sent as they are.
- The function checks the sender's origin, what files really are, a hidden field for bots, and 5 messages per 10 minutes per address. That last count is per running copy, so it is only a light brake. For real protection add a rate limit rule for `/api/feedback` in Vercel > Firewall.
- No IP address is passed on or logged. Page and system details are sent only while the switch is on.

## UNVERIFIED
- Delivery from the live site (a test message sent through the function from a Mac on 2026-12-27 arrived, with its picture and the tag), and that Vercel serves the function next to the static export.
- The desktop app: its network rule (`connect-src` in `tauri.conf.json`) changed, so it needs a new release, after the website is deployed.

`apps/web/api/package.json` marks the function as an ES module. Without it Vercel builds the function, but it crashes when it starts.
