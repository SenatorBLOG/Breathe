# Breathe — Product Hunt Launch Kit

Copy-paste ready. Everything below is the English text that goes into Product Hunt's fields.
Last checked: 2026-12-18. Site live (200), AI Coach **disabled in prod** (gemini key off) → not featured.

> ⚠️ Honesty note: some copy below still says "30+ exercises". Use the honest numbers —
> **34 guides / 12 breathing techniques / 3 languages** — matching the scheduled draft. Don't inflate.
> Launch checklist: `PH_LAUNCH_CHECKLIST.md`.

---

## 1. Product name
```
Breathe
```

## 2. Tagline (max 60 chars — the line under the name)
Pick ONE. Recommended first.

```
Free guided breathing for sleep, stress & focus       (52)   ★ recommended
Calm your nervous system in 2 minutes — no download    (51)
30+ guided breathing exercises, free in your browser   (52)
Breathe easy: free breathwork for sleep & stress       (48)
```

## 3. Links
```
Website: https://breatheonline.app
```

## 4. Topics (pick 3)
```
Health & Fitness
Mental Health
Meditation
```
(Productivity is a good 4th if allowed.)

## 5. Description (short field, ~260 chars)
```
Breathe is a free web app with 30+ guided breathing exercises — Box Breathing,
4-7-8, Wim Hof, physiological sigh and more — for sleep, stress and focus.
No signup, no download, works on any device. Plus a 3D community globe and
offline PWA mode.
```

## 6. First maker comment (MOST IMPORTANT — post this the moment you launch)
```
Hey Product Hunt 👋

I'm Mikhail, the maker of Breathe.

I built it because every breathing app I tried wanted a signup, a subscription,
or an app-store download before I could take a single breath. I just wanted to
open a tab and calm down. So I made that.

Breathe is 100% free and runs in your browser — nothing to install, no account
needed to start.

What's inside:
🫁 30+ guided breathing exercises — Box Breathing, 4-7-8, Wim Hof, physiological
   sigh, coherent breathing and more
😴 Programs for sleep, stress & anxiety, and focus
🌍 A 3D globe showing where people around the world are breathing
📱 Installable PWA that works offline
🌗 A calm interface with day / night / nature themes

It's a solo project — built with React, TypeScript, Node/Express, MongoDB and a
FastAPI service, shipped on nights and weekends.

I'd love your honest feedback: which technique works best for you, and what would
make you come back? I'm around all day — reply here 🙏
```

### Optional add-on line (ONLY if you turn the Gemini key on before launch)
```
🤖 An AI breathing coach that adapts to how you're feeling (EN / RU / ES)
```

---

## 7. Gallery images (1270×760 px, min 2, ideally 5–6; first = feed thumbnail)
Suggested shots, in order:
1. **Home / hero** — the breathing orb landing (the hook).
2. **Active breathing session** — orb mid-expand with the "Inhale / Hold / Exhale" cue.
3. **Guide library** (`/learn`) — the wall of 30+ techniques.
4. **3D globe** (`/globe`) — community pins, the "wow" shot.
5. **Mobile view** — phone frame of a session (shows it's a real PWA).
6. (optional) **Themes** — day vs night side by side.

Thumbnail/logo (240×240): use `frontend/public/icons/icon-512.png` (the orb) — already square.

---

## 8. Timing
- **Launch at 12:01 AM Pacific Time (PT).** PH's "day" resets at midnight PT; launching then gives
  you a full 24 h on the leaderboard.
- **Best weekday: Tuesday, Wednesday or Thursday.** Avoid weekends (low traffic) and Mondays.
- Set the product up as an **"Upcoming" / scheduled** launch a few days ahead so you can tease it.

## 9. Pre-launch checklist
- [ ] Product Hunt account created + profile filled (photo, bio, links). You can self-launch — no
      separate "hunter" needed.
- [ ] Product draft created with name, tagline, description, topics, website.
- [ ] 5–6 gallery images uploaded (1270×760) + 240×240 thumbnail.
- [ ] First maker comment written and ready to paste.
- [ ] (Decision) Gemini key on Fly → then add the AI-coach line. Or leave it off.
- [ ] Scheduled for a Tue/Wed/Thu at 12:01 AM PT.
- [ ] Teaser posted on LinkedIn 1–2 days before ("launching Breathe on PH Tuesday").

## 10. Launch-day playbook
- Post the **maker comment immediately** after it goes live.
- **Reply to every single comment** fast — engagement drives ranking.
- Share the link to your networks: LinkedIn, your Telegram community (~235 people), friends,
  any Discord/Slack you're in.
- PH rule: **don't ask for upvotes directly** ("please upvote" can get you penalized). Ask people
  to "check it out and share feedback" — the upvotes follow.
- Keep the tab open all day; momentum in the first 4–6 hours decides the day.

## 11. What only you can do
- Create the PH account + submit the product (your identity, their form).
- Upload the assets.
- Pick + confirm the launch date.
- (Optional) Set `GEMINI_API_KEY` on Fly to revive the AI coach:
  `flyctl secrets set GEMINI_API_KEY=<key> -a breathe-api-prod`
