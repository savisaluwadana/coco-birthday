# Coco's Royal Birthday Gala 🐾

A dreamy, whimsical, luxury birthday webpage for Coco built with Next.js App Router, Tailwind CSS, and Framer Motion.

## What this includes

- Animated aurora background with moody purple/pink/gold palette
- Glitter headline: **"Happy Birthday, Coco 🐾"**
- Spotlight photo carousel using images from `/images`
- Floating confetti + paw print rain
- Balloon pop mini-game with reveal messages and Coco photos
- Spinning cake with clickable candle blow-out effect
- Polaroid photo wall with tilt/wobble hover motion
- Royal stats, letter section, and favorite things tiles
- Soft Happy Birthday melody using Web Audio API
- Custom paw cursor follower on pointer devices

## Image loading design

- Images are read server-side from `/images` using `fs.readdirSync` in `app/page.tsx`
- Browser delivery happens through `app/api/coco-image/[name]/route.ts`

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Main files

- `app/page.tsx` — server-side image discovery from `/images`
- `app/components/coco-birthday-experience.tsx` — full animated interactive UI
- `app/api/coco-image/[name]/route.ts` — safe image file serving route
- `app/globals.css` — aurora, glitter text, and parchment typography effects
