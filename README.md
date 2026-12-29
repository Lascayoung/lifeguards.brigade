# LifeGuardsBrigade Tracker — Starter

Lightweight CRM for sharing the main video with temporary 48-hour links.

**Suggested domain / branding:** LifeGuardsBrigade.com  
(or LifeGuardsBrigade / Name for member links)

**Domain note:** Quick search did not show LifeGuardsBrigade.com as registered or for sale. It appears available. Confirm on Namecheap, GoDaddy, or Cloudflare before buying.

## Features
- Dark navy theme matching the video
- Member links: lifeguardsbrigade.com/watch/john-smith
- Temporary 48-hour share links
- Name-only gate
- Auto-fullscreen + landscape on play
- Title: “What nobody shared with you until now...”
- Completion message + FAQ videos (only after main video finishes)
- Member dashboard + admin aggregates (no individual names for admin)

## Deploy (free for ≤25 users)
1. Run `supabase/schema.sql` in a free Supabase project.
2. Copy `.env.example` → `.env.local` and add your keys.
3. Put main video in `public/main-video.mp4`.
4. `npm install && npm run dev`
5. Deploy to Vercel (free tier).

You own the code. Move it anywhere later.
