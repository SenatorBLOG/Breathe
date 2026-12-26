import GuideLayout from '../../components/GuideLayout';

// /meditation/stress — long-tail intent: "meditation for stress", "stress
// relief meditation", "meditation to relieve stress", "destress meditation",
// "meditation for stress and overwhelm". Carefully distinct from
// /meditation/anxiety: stress = accumulated load / a braced, tense body;
// anxiety = fear, worry, a racing "what-if" mind. The two cross-link both ways
// so each ranks for its own cluster instead of competing. Also cross-links to
// /breathing/desk-reset for the work-specific angle.
export default function StressMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Meditation for Stress"
      titleTop="Meditation for"
      titleAccent="stress relief"
      intro="Stress is what builds up when there is too much to do and no gap to let it go — the tight jaw, the raised shoulders, the sense of running all day. A stress meditation is a few minutes to step out of the pressure and let a long, slow exhale unwind a body that has been braced since morning. Press start and follow the orb down."
      seo={{
        title: 'Meditation for Stress Relief — Free & Online, No App',
        description: 'A free stress-relief meditation you can do in your browser. Why a long exhale unwinds the tension stress builds up, where the day stacks up, and a short guided session paced by a visual orb — no app, no sign-up.',
        canonical: '/meditation/stress',
      }}
      ctaLabel="Unwind now — free"
      preset={{ inhale: 4, hold: 0, exhale: 6, pause: 2 }}
      presetName="Unwind"
      sections={[
        {
          heading: 'Stress is a load you can set down',
          paragraphs: [
            'Stress is rarely one big event; it is accumulation. Deadlines, messages, decisions and small frictions stack up through the day, and the body stays quietly braced — shoulders up, jaw tight, breath shallow and high in the chest — long after any single thing has passed. You stop noticing it because it never fully switches off.',
            'A stress meditation interrupts that. A slow breath with a long exhale tells the nervous system the pressure has paused and the body is allowed to come down: heart rate eases, muscles let go, the chest drops. A few minutes is enough to unload a chunk of what has been building.',
            'This is different from fighting the stress or powering through it. You are not solving the workload — you are <strong>putting it down for a few minutes</strong> so your system can reset before picking it back up. That reset is what keeps a hard day from compounding into an overwhelmed one.',
            'One note: if what you feel is less a heavy load and more fear, dread, or a racing "what-if" mind, that is closer to anxiety — <em>meditation for anxiety</em> is built for exactly that.',
          ],
        },
        {
          heading: 'Where the day stacks up',
          cards: [
            { icon: '🏔️', title: 'Midday overload', desc: 'Too much at once and no slack. A few minutes down-shifts the pressure so the afternoon starts cleaner.' },
            { icon: '🫨', title: 'The clenched body', desc: 'Jaw, shoulders and chest braced for hours. A long exhale tells those muscles the alarm can switch off.' },
            { icon: '🔚', title: 'End of the workday', desc: 'Unwind the tension before you carry it home. A short sit draws a line between work and the evening.' },
            { icon: '🌪️', title: 'When it is all too much', desc: 'Overwhelm spiking. Two or three slow breaths take the edge off enough to think and reprioritise.' },
          ],
          footnote: 'You can do this at your desk with your eyes softly open. For work stress specifically, the 2-minute desk reset is built for exactly that moment.',
        },
        {
          heading: 'A stress-relief meditation, step by step',
          steps: [
            { n: '1', label: 'Press start. Sit back, feet flat, and let your shoulders drop away from your ears', note: '—' },
            { n: '2', label: 'Breathe in for 4 as the orb grows, out for 6 as it shrinks — the long exhale unwinds', note: '4–6' },
            { n: '3', label: 'On each out-breath, soften one braced place: jaw, shoulders, hands, belly', note: '🫧' },
            { n: '4', label: 'When your mind runs back to the to-do list, let the thought pass and return to the exhale', note: '↻' },
            { n: '5', label: 'After a few minutes, notice the body is a little lighter, then ease back into the day', note: '✓' },
          ],
          footnote: 'The longer exhale is doing the work. You do not need to relax on command — the breath lowers the stress response for you.',
        },
        {
          heading: 'Small resets beat one big collapse',
          paragraphs: [
            'The usual approach to stress is to absorb it all day and hope the evening fixes it — but by then it has compounded, and one long collapse on the sofa rarely resets it. <strong>Short, frequent resets work better.</strong> A few minutes when the pressure climbs keeps it from stacking into something that takes over your night.',
            'You do not need a quiet room or a spare half hour. Threading two or three of these through a demanding day — midday, after a hard meeting, before you head home — keeps your baseline from creeping up, and that protects your sleep, your mood and your patience far more than the occasional long session ever does.',
          ],
        },
      ]}
      closing={{
        title: 'Set it down for a few minutes.',
        body: 'The long exhale lowers the stress for you — just follow the orb. No account, no download, nothing to set up.',
      }}
      disclaimer="This page is general education, not medical advice. Short breathing meditations ease everyday stress for most people, but they are not a treatment for chronic stress, burnout, or a health condition. If stress is persistent, overwhelming, or affecting your sleep, body or mood, please speak with a doctor or qualified professional. If focusing on the breath feels worse, rest your attention on ambient sound or the feeling of your feet instead."
      faqs={[
        { q: 'Does meditation really help with stress?', a: 'Yes. A slow breathing meditation with a longer exhale than inhale activates the body\u2019s rest response, which lowers heart rate and releases the physical tension stress builds up — often within a few minutes. It will not remove the cause, but it resets your system so a hard day does not keep compounding.' },
        { q: 'How is meditation for stress different from meditation for anxiety?', a: 'They overlap, but the feeling differs. Stress is the load of too much pressure and a braced, tense body; this page is built to unwind that. Anxiety is more fear, worry and a racing "what-if" mind — if that is closer to what you feel, see meditation for anxiety.' },
        { q: 'How long should a stress meditation be?', a: 'Even two to three minutes helps, and short resets done often through a demanding day work better than one long session at the end. The guided orb makes a quick reset easy — you can do it at your desk whenever the pressure climbs.' },
        { q: 'What breathing pattern is best for stress?', a: 'A slow breath with the exhale longer than the inhale — this session loads in for 4, out for 6. The extended exhale is what signals your nervous system to stand down, so you do not have to try to relax; the breath lowers the stress response for you.' },
        { q: 'Can I do a stress meditation at work?', a: 'Yes, and it is one of the best places for one. It is discreet — nobody can tell you are breathing a little more slowly — and a couple of minutes between tasks stops work stress accumulating all day. For a version built specifically for the desk, see the 2-minute desk reset.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'Meditation for anxiety', href: '/meditation/anxiety' },
        { label: 'The 2-minute desk reset', href: '/breathing/desk-reset' },
        { label: 'The physiological sigh', href: '/breathing/physiological-sigh' },
        { label: 'Quick 2-minute meditation', href: '/meditation/quick' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
