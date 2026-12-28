# Breathe — Product Hunt launch checklist

**Launch date:** Wednesday, 13 January 2027, 12:01 AM PT (draft already scheduled on PH).
Copy/assets kit: see `PRODUCT_HUNT_LAUNCH.md`. This file is the actionable checklist — what's done, what's left, and the day-of playbook.

> Golden rule: honest numbers only. Use **34 guides / 12 breathing techniques / 3 languages**.
> Do **not** say "30+ exercises", invent session counts, or add star ratings. (The older kit text still shows "30+" in places — ignore it, the scheduled draft already uses the honest wording.)

---

## Status snapshot (updated 2026-12-27 — PH pre-launch checklist 11/13)
All 6 **required** PH items done → the launch is ready to publish as-is.
- [x] PH account + profile set up
- [x] Product draft created (name, tagline, description, topics, website)
- [x] 5 gallery images uploaded (1270×760)
- [x] First maker comment written (honest "12 techniques" version) — **+ AI-coach line added 2026-12-26**
- [x] Scheduled for Wed 13 Jan 2027, 00:01 PT
- [x] Brand icon unified + **deployed**; PH listing logo = new blue orb (done 2026-12-22)
- [x] GitHub repo social-preview image set (done 2026-12-22)
- [x] AI coach decision: **ON in prod** (gemini:true on Fly) — featured in the first comment
- [x] Product categories added on PH: **Meditation apps + Mental Health** (2026-12-26)
- [ ] **Video or demo** — briefed out to a separate chat; see `PH_DEMO_VIDEO_BRIEF.md`. Upload the MP4 under Edit launch → "Add video or a demo" when ready.
- [x] **Shoutouts** — added 2026-12-27: Vercel, MongoDB (Atlas), Claude Code, each with a short honest reason. (The flow: Add shoutout → click a category like "General" → the product search appears.)
- [ ] "Your MCP server" — N/A (Breathe has no MCP server; leave blank, it's optional)
- [ ] Teaser posted 1–2 days before (LinkedIn)

---

## T-minus tasks

### Now → early January
- [ ] **Deploy the icon unification** (frontend → Vercel) and verify the new blue orb shows on: browser tab, installed PWA (Android home screen), iOS "Add to Home Screen", and favicon. Reinstall the PWA on your phone to clear the old cached icon.
- [ ] **Swap the PH listing logo/thumbnail** (240×240) to the new blue orb — export from `frontend/public/icons/icon-512.png` (now the new orb). Check the gallery's first image still reads well as the feed thumbnail.
- [ ] **GitHub repo → Settings → Social preview**: upload a brand image (e.g. `brand/marketing/breathe-og.png` or the current `og-image.jpg`) so shared repo links look intentional.
- [ ] **Gemini key decision:** coach is currently OFF in prod (`AI_COACH_ENABLED=false`, no `GEMINI_API_KEY`). Either leave it off (launch as-is) or set the key on Fly + a Google Cloud budget cap + flip the flag, and add the AI-coach line to the maker comment. Default: leave off.
- [ ] (Optional) **Deploy the API to Fly** if you want the tester-signup form and/or news feed live for launch (needs `flyctl deploy` from inside `api/`; news bot also needs `CRON_SECRET` + `GEMINI_API_KEY`).

### 2–3 days before (≈ 10–11 Jan)
- [ ] Re-check the live site: `breatheonline.app` returns 200, home/breathing/learn/globe all load, no console errors, PWA installs.
- [ ] Confirm the maker comment text is final and uses honest numbers.
- [ ] Line up your network: Telegram community (~235), LinkedIn, friends, any Discord/Slack. Draft the messages now (don't ask for upvotes — ask for feedback).
- [ ] **Teaser on LinkedIn** ("launching Breathe on Product Hunt this Wednesday") — see the LinkedIn posting routine.

### Night before (12 Jan)
- [ ] Double-check the scheduled launch time (00:01 PT) and that the draft is set to go live, not just saved.
- [ ] Tabs ready: PH listing, your maker comment text, the share messages.

---

## Launch day — Wednesday 13 Jan, from 00:01 PT
- [ ] The moment it's live, **post the maker comment**.
- [ ] **Reply to every comment fast** — engagement in the first 4–6 hours decides the day.
- [ ] Share the link to your networks (feedback framing, never "please upvote" — PH penalizes it).
- [ ] Keep the tab open all day; check back hourly.
- [ ] Thank people, answer questions, note recurring feedback for a follow-up post.

## After launch
- [ ] Reply to late comments over the next 2–3 days.
- [ ] Post results/thank-you on LinkedIn + Telegram.
- [ ] Log the top feedback themes as issues/roadmap items.

---

## Only you can do (needs your login)
- Submit/confirm the PH launch and upload/replace listing assets (your identity, their form).
- Swap the PH logo/thumbnail to the new orb.
- Set the GitHub repo social-preview image.
- (Optional) `flyctl secrets set GEMINI_API_KEY=<key> -a breathe-api-prod` to revive the AI coach.

I can prep every file and walk you through the PH/GitHub steps in your browser — just say when.
