import GuideLayout from '../../components/GuideLayout';

// /meditation/beginners — long-tail intent: "meditation for beginners",
// "how to start meditating", "meditation for beginners free". Routes straight
// into the live guided session. Meditation-framed (the practice, the myths,
// the first week), cross-linked to the breathing guides for technique detail.
export default function BeginnersMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Meditation for Beginners"
      titleTop="Meditation for"
      titleAccent="beginners"
      intro="You do not need incense, an hour, or an empty mind. Meditation for beginners is just this: rest your attention on one thing, notice when it drifts, and bring it back. Start with two minutes right now — a visual orb paces your breath so there is nothing to get wrong."
      seo={{
        title: 'Meditation for Beginners — How to Start, Free & Online',
        description: 'A beginner\u2019s guide to meditation you can start right now, free in your browser. What it really is, the one myth to drop first, your first week, and a 2-minute session paced by a visual orb.',
        canonical: '/meditation/beginners',
      }}
      ctaLabel="Try your first meditation — free"
      preset={{ inhale: 5, hold: 0, exhale: 5, pause: 1 }}
      presetName="Coherent Breathing"
      sections={[
        {
          heading: 'The one myth to drop first',
          paragraphs: [
            'Almost everyone who thinks they "can\u2019t meditate" is holding the same wrong belief: that the goal is to stop thinking. It is not. The mind produces thoughts the way the heart produces beats — you cannot switch it off, and trying is what makes beginners give up.',
            'The actual practice is simpler. You pick something to pay attention to — your breath — and rest there. Your mind wanders off within seconds. You notice it wandered, and you gently come back. <strong>That noticing-and-returning is the entire exercise.</strong> A session with fifty wanders and fifty returns is not a failed session — it is fifty good reps.',
            'So you are not trying to feel blissful or blank. You are training one small muscle: the ability to notice where your attention is and choose to move it. That skill is why meditation helps with focus, stress and sleep.',
          ],
        },
        {
          heading: 'Why beginners should start with the breath',
          paragraphs: [
            'Your breath makes the easiest first anchor for three reasons: it is always with you, it is always happening in the present, and it gives wandering attention one concrete thing to return to. Traditions have started people here for thousands of years for exactly this reason.',
            'The visual orb removes the other beginner worry — "am I breathing right?" You are not. There is nothing to optimise. You simply breathe in as the orb grows and out as it shrinks, and let it carry the pace while your attention rests on the feeling of the breath.',
          ],
        },
        {
          heading: 'Your first week',
          cards: [
            { icon: '\u23f1\ufe0f', title: 'Start at 2 minutes', desc: 'Short enough that you will actually do it. You can grow it later — consistency beats length every time.' },
            { icon: '\ud83d\udd01', title: 'Same time each day', desc: 'Attach it to something you already do — after brushing your teeth, before coffee. The habit matters more than the mood.' },
            { icon: '\ud83e\ude91', title: 'Sit, do not slump', desc: 'Upright but relaxed, on a chair is fine. An alert-but-at-ease posture keeps you from drifting off to sleep.' },
            { icon: '\ud83d\udcc8', title: 'Grow slowly', desc: 'Add a minute when two feels easy. Ten minutes a day is a full, sustainable practice for most people.' },
          ],
          footnote: 'Missing a day is not failure and not a reason to quit — just start again the next day. Nobody has a perfect streak.',
        },
        {
          heading: 'Common beginner problems (all normal)',
          cards: [
            { icon: '\ud83c\udf00', title: '"I can\u2019t stop thinking"', desc: 'You are not supposed to. Noticing the thought and returning to the breath IS the practice. Busy mind, more reps.' },
            { icon: '\ud83d\ude34', title: 'I keep falling asleep', desc: 'Sit upright instead of lying down, open your eyes slightly, or meditate earlier in the day. Drowsiness usually means posture.' },
            { icon: '\ud83e\udd4a', title: 'I feel restless', desc: 'Restlessness often rises before it settles. Let it be there, keep following the orb — it usually passes within a minute or two.' },
            { icon: '\ud83e\udd14', title: '"It isn\u2019t working"', desc: 'The benefits are cumulative and quiet — a slightly longer fuse, easier sleep — not a dramatic event during the sit. Give it two weeks.' },
          ],
        },
        {
          heading: 'Your first session, step by step',
          steps: [
            { n: '1', label: 'Press start and sit upright but relaxed — shoulders down, jaw loose', note: '\u2014' },
            { n: '2', label: 'Breathe in as the orb grows, out as it shrinks. Let it set the pace', note: '\u2195' },
            { n: '3', label: 'Rest your attention on the feeling of the breath at the nose or belly', note: '\ud83d\udc43' },
            { n: '4', label: 'When you notice your mind has wandered, gently return to the breath', note: '\u21bb' },
            { n: '5', label: 'At two minutes, stop. Notice how you feel before standing up', note: '\u2713' },
          ],
          footnote: 'That is a complete meditation. Everything else — longer sessions, other techniques, different anchors — is just a variation on these five steps.',
        },
      ]}
      closing={{
        title: 'Two minutes. Right now.',
        body: 'No account, no download, nothing to read first. Press the button and follow the orb — this is the whole thing.',
      }}
      disclaimer="This page is general education, not medical or psychological advice. For most people the breath is a calming anchor — but if focusing on it brings up anxiety or distress (which can happen, particularly with a trauma or panic history), use a different anchor such as ambient sound or the feeling of your feet, and consider working with a qualified teacher or therapist."
      faqs={[
        { q: 'How do I start meditating as a complete beginner?', a: 'Sit upright, press start, and follow the orb: breathe in as it grows and out as it shrinks while resting your attention on the breath. When your mind wanders, bring it back. Two minutes is a real session — begin there.' },
        { q: 'How long should a beginner meditate?', a: 'Start with two minutes a day. It is short enough that you will actually keep it up, and consistency matters far more than length. Add a minute at a time as it gets easier; ten minutes a day is a full practice.' },
        { q: 'Do I need an app or a teacher to start?', a: 'No. You can start free in your browser right now — no download, no account, no teacher. A guided orb paces your breath so you do not need any prior experience. A teacher can help later if you want to go deeper.' },
        { q: 'What if I can\u2019t stop thinking while meditating?', a: 'That is completely normal and not a problem. The goal is not an empty mind — it is noticing when you have drifted into thought and gently returning to the breath. A busy mind just means more returns, which is more practice.' },
        { q: 'How long until meditation starts working?', a: 'Many people feel calmer within the first session, but the lasting benefits — a longer fuse, steadier focus, easier sleep — build quietly over a couple of weeks of near-daily practice. It is cumulative, not a one-off event.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'How to breathe during meditation', href: '/breathing/during-meditation' },
        { label: 'Coherent breathing', href: '/breathing/coherent' },
        { label: 'Meditation for anxiety', href: '/meditation/anxiety' },
        { label: 'Box breathing', href: '/breathing/box-breathing' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
