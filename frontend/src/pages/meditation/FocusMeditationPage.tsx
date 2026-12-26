import GuideLayout from '../../components/GuideLayout';

// /meditation/focus — long-tail intent: "meditation for focus", "focus
// meditation", "concentration meditation", "meditation to focus", "meditation
// for studying / work". Distinct from /breathing/focus (breathing-technique
// framing, a 3-minute box routine): this is the meditation / attention-training
// angle — the notice-and-return mechanism IS focus practice — and cross-links
// to the technique page rather than repeating it.
export default function FocusMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Meditation for Focus"
      titleTop="Meditation for"
      titleAccent="focus"
      intro="A focus meditation is attention training, not relaxation. Every time your mind drifts and you bring it back, you do one rep of exactly the skill that deep work and studying demand. A visual orb paces a steady box breath so your attention has one clear place to rest — and so the practice is the point, not getting the breathing right."
      seo={{
        title: 'Meditation for Focus — Train Your Attention, Free & Online',
        description: 'A free focus meditation you can do in your browser. Why the notice-and-return of meditation is literally attention training, when it helps most, and a short guided session paced by a visual orb — no app, no sign-up.',
        canonical: '/meditation/focus',
      }}
      ctaLabel="Sharpen your focus — free"
      preset={{ inhale: 4, hold: 4, exhale: 4, pause: 4 }}
      presetName="Box 4-4-4-4"
      sections={[
        {
          heading: 'How meditation builds focus',
          paragraphs: [
            'Focus is not something you summon by trying harder. It is the ability to notice when your attention has wandered and bring it back — again, and again, and again. That is also the entire mechanism of meditation. So a focus meditation is not a break from the work; it rehearses the one skill the work keeps asking for.',
            'There is a second effect. Scattered attention is usually over-arousal: a keyed-up nervous system bouncing between tabs. A steady, even breath — in for 4, hold, out for 4, hold — settles that arousal to the level where sustained attention is actually possible. You arrive at the task calmer and sharper rather than wired.',
            '<strong>You are not trying to empty your mind.</strong> Thoughts will keep arriving. Noticing one and coming back to the breath is a successful rep, not a failure — and those reps are exactly what transfer to your work.',
          ],
        },
        {
          heading: 'When a focus meditation helps most',
          cards: [
            { icon: '🧑‍💻', title: 'Before deep work', desc: 'A few minutes before you start settles the mental static so you drop into the task instead of circling it.' },
            { icon: '🗂️', title: 'When you keep tab-switching', desc: 'Constant switching is scattered arousal, not weak willpower. A short sit lowers it so your attention can hold.' },
            { icon: '📚', title: 'Before studying or an exam', desc: 'Calms the pre-study jitters and rehearses the exact return-your-attention skill that revision demands.' },
            { icon: '🌀', title: 'Busy but unfocused', desc: 'Plenty to do and none of it sticking. A few paced breaths clear the noise so you can pick one thing and begin.' },
          ],
          footnote: 'You can do this at your desk with your eyes softly open. The point is to settle, not to disappear into a long sit.',
        },
        {
          heading: 'A short focus meditation, step by step',
          steps: [
            { n: '1', label: 'Put your phone out of reach and close the extra tabs, then press start', note: '—' },
            { n: '2', label: 'Breathe the box with the orb: in 4 as it grows, hold 4, out 4 as it shrinks, hold 4', note: '4·4·4·4' },
            { n: '3', label: 'Rest your attention on the orb and the count — that is the single object', note: '🎯' },
            { n: '4', label: 'When your mind jumps to the task or your phone, notice it and come back', note: '↻' },
            { n: '5', label: 'After about three minutes, decide the one next action and start it', note: '✓' },
          ],
          footnote: 'Noticing you drifted and returning is one rep of focus. A session with many returns is a strong session, not a failed one.',
        },
        {
          heading: 'Why a few minutes beats pushing through',
          paragraphs: [
            'When focus slips, the instinct is to force it — grip harder, reread the same line, push through. That rarely works, because the problem is the state you are in, not the effort you are making. A short meditation changes the state: it lowers the arousal and resets the attention, so the next stretch of work comes easier instead of being wrestled out of a scattered mind.',
            'Done regularly, the effect compounds. <strong>Short daily reps build the attention muscle</strong> far more than the occasional long sit — the same way a few minutes most days beats a marathon session once a month. Pair it with the breathing technique on its own when you want the pattern without the meditation framing.',
          ],
        },
      ]}
      closing={{
        title: 'Settle, then start.',
        body: 'A few paced breaths now, then straight into the one thing that matters. No account, no download, nothing to set up.',
      }}
      disclaimer="This page is general education, not medical advice. A short attention practice sharpens focus for most people, but it is not a treatment for ADHD or a clinical attention disorder — if focus problems are persistent and disruptive, speak with a qualified professional. If focusing on the breath brings up anxiety, rest your attention on the orb\u2019s movement or ambient sound instead."
      faqs={[
        { q: 'Does meditation actually improve focus?', a: 'Yes, in two ways. The practice itself is attention training — every time you notice your mind has wandered and return it, you rehearse the exact skill that sustained work requires. And a steady breath lowers the over-arousal that usually sits behind scattered focus, so you can concentrate more easily straight afterwards.' },
        { q: 'How long should a focus meditation be?', a: 'Even two to three minutes before a task helps, and that is what the guided session is built for. Short sessions done regularly build the attention muscle more than the occasional long one. If you have time, five to ten minutes gives attention more room to settle.' },
        { q: 'What is the best breathing pattern for focus?', a: 'An even, balanced breath rather than a long sedating exhale. This session loads box breathing — in for 4, hold 4, out 4, hold 4 — because equal counts calm you while keeping you alert, which is exactly what focus needs. For the breathing-technique version on its own, see breathing for focus.' },
        { q: 'Should I meditate before studying or working?', a: 'It is one of the best times. A few paced breaths before you start clear the mental static, lower the jitters, and rehearse returning your attention — so you drop into the task faster instead of circling it. Decide your single next action before you open anything.' },
        { q: 'Can a focus meditation help with procrastination?', a: 'Often, yes. Procrastination is frequently avoidance of the keyed-up, scattered feeling of starting. Settling that feeling with a short breath meditation, then committing to one small next action, lowers the barrier to begin — which is usually the hardest part.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'Breathing for focus', href: '/breathing/focus' },
        { label: 'Box breathing', href: '/breathing/box-breathing' },
        { label: 'The 2-minute desk reset', href: '/breathing/desk-reset' },
        { label: 'Meditation for beginners', href: '/meditation/beginners' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
