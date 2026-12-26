import GuideLayout from '../components/GuideLayout';

// /meditation — the meditation-intent landing hub.
//
// Captures search intent for "meditate online", "online meditation", "free
// meditation", "guided meditation online", "how to meditate" and routes those
// visitors straight into the live guided session (/breathing). It is honest
// about what the tool is: a breath-focused meditation you do in the browser,
// paced by a visual orb — not a library of spoken guided meditations.
export default function MeditationPage() {
  return (
    <GuideLayout
      eyebrow="Meditate Online"
      titleTop="Meditate online,"
      titleAccent="free — no app"
      intro="Close the extra tabs, press start, and follow a glowing orb as it paces your breath. Breath-focused meditation is the simplest way in — nothing to install, no account, no subscription. Open your browser and begin in about thirty seconds."
      seo={{
        title: 'Meditate Online Free — Guided Breathing Meditation, No App',
        description: 'Meditate online for free, right in your browser. A visual orb paces your breath for calm, sleep, focus or anxiety — guided breathing meditation with no app, no download and no sign-up.',
        canonical: '/meditation',
      }}
      ctaLabel="Start meditating — free"
      preset={{ inhale: 5, hold: 0, exhale: 5, pause: 1 }}
      presetName="Coherent Breathing"
      sections={[
        {
          heading: 'What "meditate online" means here',
          paragraphs: [
            'There are two broad kinds of meditation app. One narrates — a voice talks you through a body scan or a visualisation. The other gives you an <strong>anchor</strong> and gets out of the way. Breathe is the second kind.',
            'You meditate by resting your attention on your breath while a visual orb paces it — grow to breathe in, shrink to breathe out. That is a complete, time-tested meditation: <em>breath-focused</em> or <em>anchor</em> meditation, the same practice taught at the start of almost every tradition. The orb just means you can stop counting and clock-watching and actually settle.',
            'It runs entirely in your browser. No app store, no account, no trial — the whole thing is free and starts in one click.',
          ],
        },
        {
          heading: 'Why the breath is the easiest way to start',
          paragraphs: [
            'Beginners usually bounce off meditation for one reason: with nothing to hold onto, the mind just spins, and it feels like failing. The breath fixes that. It is always with you, it is happening right now, and it gives attention a single, concrete thing to return to.',
            'The visual pacing removes the other beginner worry — "am I doing it right?" You are not managing anything or hitting a target. You follow the orb, your mind wanders, you notice and come back. That noticing-and-returning <strong>is</strong> the meditation; a session with fifty wanderings and fifty returns is a good session.',
          ],
        },
        {
          heading: 'Pick a pace for how you feel',
          cards: [
            { icon: '🌊', title: 'Calm & anxiety', desc: 'Coherent breathing — five in, five out — settles an agitated nervous system within a few minutes.' },
            { icon: '🌙', title: 'Sleep', desc: 'The 4-7-8 pattern lengthens the exhale to tip the body toward rest. Do it lying down.' },
            { icon: '🎯', title: 'Focus', desc: 'Box breathing (4-4-4-4) clears mental static before deep work or study.' },
            { icon: '🔥', title: 'Energy', desc: 'The Wim Hof style of rapid cycles wakes you up — natural alertness without caffeine.' },
          ],
          footnote: 'Not sure? Start with coherent breathing. It is the gentlest, suits almost everyone, and is what the button below loads.',
        },
        {
          heading: 'How to meditate online in two minutes',
          steps: [
            { n: '1', label: 'Press start and sit upright but relaxed — shoulders down, jaw loose', note: '—' },
            { n: '2', label: 'Breathe in as the orb grows, out as it shrinks. Let it set the pace', note: '↕' },
            { n: '3', label: 'Rest your attention on the breath. When the mind wanders, that is normal', note: '↺' },
            { n: '4', label: 'Gently bring attention back to the orb — every return is one rep', note: '↻' },
          ],
          footnote: 'Two minutes is enough to feel a shift. Five to ten minutes is a full session. There is no wrong length.',
        },
      ]}
      closing={{
        title: 'Your first minute starts now',
        body: 'No sign-up, no download, no decisions to make. Press the button and follow the orb.',
      }}
      disclaimer="This page is general education, not medical advice. For most people, focusing on the breath is calming — but if it triggers anxiety or panic (which can happen, particularly with a trauma or panic history), use a different anchor such as ambient sound or the feeling of your feet, and consider working with a qualified teacher or therapist."
      faqs={[
        { q: 'Can I meditate online for free?', a: 'Yes. Breathe is free and runs in your browser — no account, no download, no subscription. Press start and a visual orb paces your breath for a guided meditation session.' },
        { q: 'Do I need to download an app to meditate?', a: 'No. Everything works on the web, on phone or computer. If you want it on your home screen you can install it as a free app (a PWA) in one tap, but that is optional — the web version is the full thing.' },
        { q: 'How do I meditate as a complete beginner?', a: 'Follow the orb. Breathe in as it grows and out as it shrinks, and rest your attention on the sensation of breathing. Your mind will wander — noticing that and coming back is the whole practice, not a mistake.' },
        { q: 'Is guided breathing the same as meditation?', a: 'Breath-focused meditation — using the breath as the anchor for attention — is one of the oldest and most common forms of meditation, and that is exactly what a guided breathing session is. It is not the same as a narrated body-scan or visualisation, but it is genuinely meditation.' },
        { q: 'How long should I meditate?', a: 'Two minutes is enough to feel calmer; five to ten minutes makes a fuller session. Consistency matters far more than length — a short daily sit beats an occasional long one.' },
      ]}
      related={[
        { label: 'Meditation for beginners', href: '/meditation/beginners' },
        { label: 'Meditation for anxiety', href: '/meditation/anxiety' },
        { label: 'Meditation for sleep', href: '/meditation/sleep' },
        { label: 'Quick 2-minute meditation', href: '/meditation/quick' },
        { label: 'Meditation for focus', href: '/meditation/focus' },
        { label: 'Morning meditation', href: '/meditation/morning' },
        { label: 'Meditation for stress', href: '/meditation/stress' },
        { label: 'Coherent breathing', href: '/breathing/coherent' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
