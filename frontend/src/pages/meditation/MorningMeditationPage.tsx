import GuideLayout from '../../components/GuideLayout';

// /meditation/morning — long-tail intent: "morning meditation", "morning
// meditation routine", "meditation in the morning", "meditation to start the
// day", "5 minute morning meditation". Distinct from /breathing/morning-ritual
// (a 3-minute energising breathwork sequence): this is the meditation angle —
// a short grounding sit to set the tone and meet the day on purpose — and
// cross-links to the breathwork ritual rather than repeating it.
export default function MorningMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Morning Meditation"
      titleTop="A morning"
      titleAccent="meditation"
      intro="How the first few minutes go tends to set the tone for the whole day. A morning meditation is a short, deliberate pause before the day grabs you — before the phone, the inbox, the rush. Sit, follow the orb for a few even breaths, and meet the day on purpose instead of already behind it."
      seo={{
        title: 'Morning Meditation — A Free, Calm Start to Your Day',
        description: 'A free morning meditation you can do in your browser. Why the first few minutes set the tone, what a short morning sit does for the day, and a quick guided session paced by a visual orb — no app, no sign-up.',
        canonical: '/meditation/morning',
      }}
      ctaLabel="Start your day calm — free"
      preset={{ inhale: 4, hold: 1, exhale: 4, pause: 1 }}
      presetName="Morning Balance"
      sections={[
        {
          heading: 'Why the morning sets the tone',
          paragraphs: [
            'Most of us start the day reactive: the alarm, then straight to the phone, answering other people\u2019s demands before we are fully awake. A few quiet minutes first does the opposite — it lets you choose the state you begin in rather than inheriting whatever the notifications hand you.',
            'A morning meditation is not about forcing calm or emptying your mind. It is a short pause to arrive: feel yourself awake, steady the breath, and set a simple intention for the next few hours. Even a couple of minutes changes how reactive the rest of the morning feels.',
            'The breath here is even and gentle, not the long sedating exhale you would use at night — you want to wake up and settle, not drift back toward sleep. <strong>Steady, not sleepy.</strong>',
          ],
        },
        {
          heading: 'What a morning sit does for the day',
          cards: [
            { icon: '📵', title: 'Before the phone', desc: 'Starting with a few breaths instead of a scroll means the day begins on your terms, not the feed\u2019s.' },
            { icon: '🧭', title: 'A clear intention', desc: 'One small line — how you want to show up today — gives the hours ahead something to steer by.' },
            { icon: '🫧', title: 'Less reactive', desc: 'Meeting the day from a settled baseline makes the first stressors land softer and easier to handle.' },
            { icon: '☕', title: 'Before coffee or after', desc: 'Either works. Some like the still minute before caffeine; others after the first sip. Pick what sticks.' },
          ],
          footnote: 'You can keep your eyes softly open if closing them makes you drowsy — the aim is an awake, settled start, not a second doze.',
        },
        {
          heading: 'A short morning meditation, step by step',
          steps: [
            { n: '1', label: 'Sit upright somewhere you will not lie back down, then press start', note: '—' },
            { n: '2', label: 'Breathe evenly with the orb — in 4, a soft hold, out 4 — awake and steady', note: '4-4' },
            { n: '3', label: 'For the first breaths, just feel yourself waking up: the light, the sounds, the body', note: '🌅' },
            { n: '4', label: 'Then set one simple intention for the day and let it rest with the breath', note: '🧭' },
            { n: '5', label: 'After a few minutes, take one fuller breath and start the day on purpose', note: '✓' },
          ],
          footnote: 'Two or three minutes is plenty. The point is the deliberate start, not the length — doing it most days matters more than doing it long.',
        },
        {
          heading: 'Make it the first thing',
          paragraphs: [
            'A morning meditation only works if it survives contact with a busy morning, and the trick is to <strong>anchor it to something you already do first</strong> — before you pick up the phone, right after you sit up in bed, or the moment the kettle goes on. Tie it to that cue and you do not have to remember or decide.',
            'Keep it small enough that it never feels like one more task. A reliable two minutes every morning will reshape how your days start far more than an ambitious ten minutes you manage twice and abandon. If you want an energising breathwork version instead of a quiet sit, the morning breathing ritual is built for that.',
          ],
        },
      ]}
      closing={{
        title: 'Start tomorrow on purpose.',
        body: 'A couple of quiet breaths before the day begins. No account, no download — try it right now.',
      }}
      disclaimer="This page is general education, not medical advice. A short morning breath practice is calming and grounding for most people. If focusing on the breath brings up anxiety or panic, rest your attention on ambient sound or the feeling of your body in the seat instead, and consider working with a qualified teacher or therapist."
      faqs={[
        { q: 'What is a morning meditation?', a: 'A short, deliberate pause at the start of the day — usually a few minutes of settling your attention and steadying your breath before the rush begins. The aim is to choose the state you start in rather than reacting straight to your phone and inbox.' },
        { q: 'How long should a morning meditation be?', a: 'Two to five minutes is plenty, and consistency matters far more than length. A reliable two minutes every morning will do more for your days than a long session you only manage occasionally. The guided orb makes a short sit effortless.' },
        { q: 'Should I meditate before or after coffee?', a: 'Whichever you will actually keep up. Some people like the still minute before caffeine kicks in; others prefer a few breaths after the first sip. The best time is the one you can anchor to something you already do every morning.' },
        { q: 'Is a morning meditation different from a night one?', a: 'The intent and the breath differ. A morning sit uses an even, gentle breath to wake up and settle so you start steady and alert. A night practice uses a long, sedating exhale to wind down toward sleep — see meditation for sleep for that.' },
        { q: 'What should I think about during a morning meditation?', a: 'Less thinking, more arriving. Spend the first breaths simply noticing you are awake — the light, the sounds, the body — then set one simple intention for how you want to show up today. When your mind wanders to the to-do list, gently come back.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'Morning breathing ritual', href: '/breathing/morning-ritual' },
        { label: 'Wim Hof for energy', href: '/breathing/wim-hof' },
        { label: 'Quick 2-minute meditation', href: '/meditation/quick' },
        { label: 'Meditation for beginners', href: '/meditation/beginners' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
