import GuideLayout from '../../components/GuideLayout';

// /meditation/quick — long-tail intent: "quick meditation", "2 minute
// meditation", "short meditation", "fast meditation", "meditation break".
// Distinct from /breathing/desk-reset (work-stress, breathing-technique
// framing): this is the general "I only have two minutes to meditate"
// intent — anywhere, any time — framed as meditation, and cross-linked.
export default function QuickMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Quick Meditation"
      titleTop="A 2-minute"
      titleAccent="meditation"
      intro="You do not need twenty minutes or a cushion. A quick meditation is a deliberate two-minute reset you can take anywhere — between meetings, mid-overwhelm, or whenever your head is too full. Press start, follow the orb for a few slow breaths, and come back a notch calmer."
      seo={{
        title: 'Quick Meditation — A Free 2-Minute Reset, No App',
        description: 'A free 2-minute meditation you can do anywhere in your browser. Why a short reset genuinely works, the best moments to use one, and a quick guided session paced by a visual orb — no app, no sign-up.',
        canonical: '/meditation/quick',
      }}
      ctaLabel="Take two minutes — free"
      preset={{ inhale: 4, hold: 0, exhale: 6, pause: 1 }}
      presetName="Quick Reset"
      sections={[
        {
          heading: 'Why two minutes is enough',
          paragraphs: [
            'The idea that meditation only counts if it lasts twenty minutes is what stops most people doing it at all. The nervous system does not work on that clock. A few slow breaths with a longer exhale than inhale start shifting you out of stress mode within <strong>60 to 90 seconds</strong> — the first two minutes do most of the useful work.',
            'A quick meditation is not a watered-down version of the real thing. It is the real thing, used as a reset: you interrupt the stress that has been quietly building, drop your arousal a notch, and give your attention a moment to unclench before the next thing. Done a few times a day, those small resets add up to more than one long session you keep putting off.',
            'The point is not to reach some deep state. It is to change how you feel in the next minute, and to do it often enough that it becomes a reflex.',
          ],
        },
        {
          heading: 'The best moments for a quick reset',
          cards: [
            { icon: '📞', title: 'Before something', desc: 'A meeting, a call, a hard conversation. Two minutes beforehand settles the nerves and clears the mental static so you arrive present.' },
            { icon: '🔀', title: 'Between tasks', desc: 'Context-switching is where focus leaks. A short reset closes one task cleanly before you open the next instead of carrying the residue.' },
            { icon: '🥱', title: 'The afternoon dip', desc: 'When energy and attention sag, a paced breath resets you better than another coffee — and without the later crash.' },
            { icon: '🌪️', title: 'When overwhelm spikes', desc: 'Too much at once, chest tightening. Two minutes on the long exhale takes the edge off so you can think again.' },
          ],
          footnote: 'You can do this anywhere — at your desk, on a train, in a waiting room. Your eyes can stay softly open if closing them is not practical.',
        },
        {
          heading: 'The two-minute reset, step by step',
          steps: [
            { n: '1', label: 'Press start. Sit back, feet flat, shoulders down, jaw loose', note: '—' },
            { n: '2', label: 'Breathe in for 4 as the orb grows, out for 6 as it shrinks — the longer exhale does the work', note: '4–6' },
            { n: '3', label: 'Rest your attention on the breath, or on the feeling of your feet if that is easier', note: '🌬️' },
            { n: '4', label: 'When your mind jumps to your to-do list, that is normal — notice it and come back', note: '↻' },
            { n: '5', label: 'After about two minutes, take one normal breath and carry on', note: '✓' },
          ],
          footnote: 'That is a complete meditation. A longer sit is just more of the same — the two-minute version is not a compromise, it is a dose that fits your day.',
        },
        {
          heading: 'Make it a reflex',
          paragraphs: [
            'A quick meditation only helps if you actually reach for it, and the way to make that automatic is to <strong>attach it to something you already do.</strong> Pick a cue that happens several times a day — before you open your inbox, when you sit down after standing up, each time you refill your water — and let that cue trigger two minutes of paced breath.',
            'Done this way, you are not trying to carve out meditation time. You are threading tiny resets through the day you already have, and that consistency is what builds the calmer baseline over weeks — far more than the occasional long session ever does.',
          ],
        },
      ]}
      closing={{
        title: 'Two minutes. Right now.',
        body: 'No account, no download, nothing to set up. Press the button, follow the orb, and come back a little steadier.',
      }}
      disclaimer="This page is general education, not medical advice. For most people a short paced breath is calming — but if focusing on the breath brings up anxiety or panic (which can happen, particularly with a trauma or panic history), rest your attention on ambient sound or the feeling of your feet instead, and consider working with a qualified teacher or therapist."
      faqs={[
        { q: 'Can a 2-minute meditation actually do anything?', a: 'Yes. A few slow breaths with a longer exhale than inhale begin shifting your nervous system out of stress mode within 60 to 90 seconds, so two minutes is enough to feel calmer and more focused. Short resets done often also add up to a steadier baseline over time — consistency matters more than length.' },
        { q: 'When should I do a quick meditation?', a: 'Any time your head is too full or your stress is climbing: before a meeting or hard conversation, when switching between tasks, during the afternoon energy dip, or the moment overwhelm spikes. Attaching it to something you already do each day is the easiest way to make it a habit.' },
        { q: 'Do I need to close my eyes or sit cross-legged?', a: 'No. You can do it at a desk, on a train, or in a waiting room with your eyes softly open. Sit back, relax your shoulders, and follow the orb. The posture and the setting do not matter nearly as much as the slow, long exhale.' },
        { q: 'Can I do a quick meditation at work?', a: 'Yes, and it is one of the best places for one. It is discreet — nobody can tell you are breathing a little more slowly — and two minutes between meetings interrupts the stress that otherwise builds all day. If you want a version built specifically for desk stress, see the 2-minute desk reset.' },
        { q: 'How is this different from a full meditation?', a: 'It is the same practice and the same mechanism, just a shorter dose. A longer session gives more time to settle, but it is not categorically different — and a two-minute meditation you actually do beats a twenty-minute one you keep skipping.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'The 2-minute desk reset', href: '/breathing/desk-reset' },
        { label: 'The physiological sigh', href: '/breathing/physiological-sigh' },
        { label: 'Box breathing', href: '/breathing/box-breathing' },
        { label: 'Meditation for beginners', href: '/meditation/beginners' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
