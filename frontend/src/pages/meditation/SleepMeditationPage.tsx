import GuideLayout from '../../components/GuideLayout';

// /meditation/sleep — long-tail intent: "meditation for sleep",
// "sleep meditation", "guided meditation to fall asleep", "meditation to
// sleep free". Deliberately distinct from the breathing-technique sleep pages
// (/breathing/4-7-8, /sleep/breathwork-for-deep-sleep): this is the meditation
// angle — lying down, winding the mind down, letting the count fade as you
// drift — and it cross-links to those for the technique detail.
export default function SleepMeditationPage() {
  return (
    <GuideLayout
      eyebrow="Meditation for Sleep"
      titleTop="Meditation for"
      titleAccent="sleep"
      intro="If your body is tired but your mind will not switch off, a sleep meditation gives the mind one quiet thing to do while a long, slow exhale tells your body it is safe to let go. Lie down, press start, and follow the orb — breathe in as it grows, out, longer, as it shrinks. There is nothing to get right."
      seo={{
        title: 'Meditation for Sleep — Fall Asleep Faster, Free & Online',
        description: 'A free sleep meditation you can do right in your browser. Why a long exhale and a single anchor quiet a racing mind, a short guided wind-down to do lying in bed, and what to do when your thoughts will not stop.',
        canonical: '/meditation/sleep',
      }}
      ctaLabel="Wind down now — free"
      preset={{ inhale: 4, hold: 0, exhale: 8, pause: 1 }}
      presetName="4-8 Wind-Down"
      sections={[
        {
          heading: 'How a sleep meditation actually works',
          paragraphs: [
            'Most sleeplessness is not tiredness missing — it is arousal left switched on. Your body is ready for sleep, but your nervous system is still in low-level alert, rehearsing tomorrow and replaying today. You cannot force that off, which is exactly why "just stop thinking and go to sleep" never works.',
            'A sleep meditation works on the switch instead of the thoughts. Making your <strong>exhale much longer than your inhale</strong> activates the parasympathetic "rest" response — heart rate drifts down, muscles loosen, and the body starts moving toward sleep on its own. At the same time, resting your attention on the breath gives the mind a single, boring, repeating thing to do, so it stops generating the stream of thoughts that keeps you awake.',
            'That is the whole mechanism: a long out-breath to lower the body, and a gentle anchor to quiet the mind. The session below uses a 4-in, 8-out pace for exactly this. You do not wait to "feel sleepy" — you let the breath carry you there.',
          ],
        },
        {
          heading: 'Set the scene first',
          cards: [
            { icon: '🛏️', title: 'Do it lying down', desc: 'Unlike daytime meditation, here you want to drift off. Lie in bed, on your back or side, and let the posture help rather than fight it.' },
            { icon: '🌑', title: 'Dark and cool', desc: 'Lights off, room on the cool side. Turn your screen brightness all the way down — you are following the orb by its rhythm, not staring at it.' },
            { icon: '📵', title: 'Phone face down', desc: 'Start the session, then put the phone down and look away or close your eyes. No notifications, no clock-watching.' },
            { icon: '🔄', title: 'Let the count fade', desc: 'Follow the pace at first, then stop trying. As you get drowsy, let the numbers blur and the breath run itself. Falling asleep mid-session is the goal.' },
          ],
          footnote: 'You do not need to finish the session. The best outcome is that you never reach the end because you were already asleep.',
        },
        {
          heading: 'A bedtime breathing meditation',
          steps: [
            { n: '1', label: 'Lie down comfortably, screen dimmed, and press start', note: '🛏️' },
            { n: '2', label: 'Breathe in for 4 as the orb grows, out for 8 as it shrinks — long and slow', note: '4–8' },
            { n: '3', label: 'Rest your attention on the long exhale, as if sinking a little with each one', note: '🌊' },
            { n: '4', label: 'When a thought pulls you away, do not fight it — name it "thinking" and return to the breath', note: '↻' },
            { n: '5', label: 'Let the pace and the counting fade as you get drowsy. Let yourself drift', note: '💤' },
          ],
          footnote: 'If you are still awake after the session, that is fine — keep the exhale longer than the inhale and let the breath run on its own. Calm is the aim; sleep usually follows it.',
        },
        {
          heading: 'When your mind will not stop',
          paragraphs: [
            'The classic 2am trap is lying there trying to think your way to sleep — and the harder you try, the more awake you get. Two things help. First, <strong>do not check the time.</strong> The "only five hours left" calculation injects a fresh shot of adrenaline and restarts the spiral.',
            'Second, give the thoughts somewhere to go instead of pushing them away. If tomorrow\u2019s to-do list keeps surfacing, picture setting each item down in a box to deal with in the morning, then come back to the exhale. You are not solving anything right now — you are parking it. Keep returning to the long out-breath, and let the body\u2019s calm pull the mind down with it.',
          ],
          footnote: 'If racing thoughts at night are a regular problem, the dedicated guide below goes deeper — the key idea is the same: lower the body first, and the mind quiets as a consequence.',
        },
      ]}
      closing={{
        title: 'Lights off. Press start.',
        body: 'No account, no download, nothing to read first. Dim the screen, lie down, and let the long exhale do the work.',
      }}
      disclaimer="This page is general education, not medical advice, and it does not diagnose or treat any condition. A sleep meditation can help you wind down, but it is not a treatment for insomnia, sleep apnea, or any sleep disorder. If you regularly cannot fall or stay asleep, feel unrested despite enough hours, or snore and gasp at night, please speak with a doctor."
      faqs={[
        { q: 'Does meditation really help you fall asleep?', a: 'Yes, for the common kind of sleeplessness where your body is tired but your mind will not settle. A breath-focused sleep meditation with a long exhale activates the body\u2019s rest response and gives the mind a single anchor, so it stops generating the thoughts that keep you awake. It is not a treatment for a diagnosed sleep disorder.' },
        { q: 'Should I meditate in bed or sitting up?', a: 'For a sleep meditation, lie down in bed. Daytime meditation keeps you upright on purpose so you stay alert, but here the goal is the opposite — you want to drift off, so let the posture help you.' },
        { q: 'How long before bed should I do it?', a: 'Right as you get into bed with the lights off is ideal — the aim is to fall asleep during or just after the session. A few minutes is enough; you do not need to finish it.' },
        { q: 'What if I still do not fall asleep?', a: 'That is okay and very common — do not turn it into a second thing to fail at. Keep the exhale longer than the inhale, do not check the clock, and let the breath run on its own. Even if sleep takes a while, you are resting your nervous system, which is the thing that lets sleep come.' },
        { q: 'Is this the same as a sleep story?', a: 'No. A sleep story narrates something gentle for you to follow; this is a breath-focused meditation where you rest your attention on your own breathing. Both can work — some people prefer a voice, others prefer the quiet. You can try a narrated AI sleep story separately if you like.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: '4-7-8 breathing for sleep', href: '/breathing/4-7-8' },
        { label: 'Breathwork for deep sleep', href: '/sleep/breathwork-for-deep-sleep' },
        { label: 'Racing thoughts at 3am', href: '/breathing/racing-thoughts' },
        { label: 'Meditation for anxiety', href: '/meditation/anxiety' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
