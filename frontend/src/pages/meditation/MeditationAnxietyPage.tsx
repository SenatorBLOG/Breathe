import GuideLayout from '../../components/GuideLayout';

// /meditation/anxiety — long-tail intent: "meditation for anxiety",
// "how to meditate when anxious". Deliberately distinct from
// /breathing/anxiety (breathing-technique framing): this is the meditation
// angle (the practice, the honest limits, what to do when breath focus makes
// anxiety worse). The two are cross-linked, not duplicated.
export default function MeditationAnxietyPage() {
  return (
    <GuideLayout
      eyebrow="Meditation for Anxiety"
      titleTop="Meditation for"
      titleAccent="anxiety"
      intro="When anxiety spikes, you cannot think your way calm — but you can breathe your way there. A slow, breath-focused meditation tells the body the threat is over, usually within a minute or two. Press start and let the orb lead; you do not have to do anything but follow it."
      seo={{
        title: 'Meditation for Anxiety — Calm a Racing Mind, Free Online',
        description: 'Breath-focused meditation for anxiety you can do free in your browser. Why a long exhale calms the nervous system in minutes, a short guided session, and what to do if focusing on your breath feels worse.',
        canonical: '/meditation/anxiety',
      }}
      ctaLabel="Calm down now — free"
      preset={{ inhale: 4, hold: 0, exhale: 6, pause: 1 }}
      presetName="Extended Exhale"
      notice={{
        title: 'If you are in crisis right now',
        body: 'Meditation is not emergency care. If you feel unsafe or are thinking about harming yourself, contact your local emergency number or a crisis line now — in the US call or text <strong>988</strong>. This page is for everyday anxiety, not a mental-health emergency.',
      }}
      sections={[
        {
          heading: 'How meditation actually calms anxiety',
          paragraphs: [
            'Anxiety is your fight-or-flight system firing — a surge of adrenaline that speeds your heart, tightens your chest and floods your mind with "what ifs". You cannot argue it down, because the alarm is in the body, not the logic.',
            'The breath is the one part of that system you can run on purpose, and it works as a two-way switch. Making your <strong>exhale longer than your inhale</strong> activates the vagus nerve and the parasympathetic "rest" response, which slows the heart and lowers the adrenaline — often within 60 to 90 seconds. A breath-focused meditation does two things at once: it drives that physiological calm, and it gives your spinning attention somewhere to rest instead of the worry.',
            'This is why the session below uses a longer out-breath than in-breath. You do not have to believe it or try hard — follow the orb and let the mechanism do the work.',
          ],
        },
        {
          heading: 'When focusing on your breath makes it worse',
          paragraphs: [
            'Be honest with yourself here: for some people — often those with a history of panic attacks or trauma — paying close attention to the breath <em>increases</em> anxiety, because noticing the heartbeat and breathing can feel like the early signs of a panic attack. If that is you, breath focus is not the right anchor, and pushing through it is not brave, it is counterproductive.',
            'The fix is simple: <strong>change the anchor.</strong> Rest your attention on ambient sound, the feeling of your feet on the floor, or an object in the room instead of the breath. You still get the calming effect of slow breathing — just let the orb pace your body while your attention stays somewhere that feels safe.',
          ],
          footnote: 'If anxiety is frequent, overwhelming, or stopping you living your life, this is a tool alongside professional help, not a replacement for it. Talk to a doctor or therapist.',
        },
        {
          heading: 'Match the practice to the moment',
          cards: [
            { icon: '\ud83d\udca8', title: 'Acute panic', desc: 'When it hits hard, start with a physiological sigh — a double inhale and a long exhale — a few times, then settle into the paced breath.' },
            { icon: '\ud83c\udf0a', title: 'General anxiety', desc: 'Coherent breathing at five in, five out (or the 4-in, 6-out below) is the steady, sustainable choice for everyday worry.' },
            { icon: '\ud83c\udf19', title: 'Anxious at night', desc: 'The 4-7-8 pattern lengthens the exhale further to tip you toward sleep when a racing mind keeps you awake.' },
            { icon: '\ud83e\udde0', title: 'Racing thoughts', desc: 'You cannot out-think overthinking. Lower the body\u2019s arousal with the breath first, and the mental noise quiets as a consequence.' },
          ],
        },
        {
          heading: 'A two-minute anxiety meditation',
          steps: [
            { n: '1', label: 'Press start. Sit or lie down, feet grounded, shoulders dropped', note: '\u2014' },
            { n: '2', label: 'Breathe in for 4 as the orb grows, out for 6 as it shrinks — the long exhale is the point', note: '4\u20136' },
            { n: '3', label: 'Rest your attention on the exhale (or on sound, if breath focus feels bad)', note: '\ud83d\udd0a' },
            { n: '4', label: 'When a worried thought pulls you away, name it "thinking" and return', note: '\u21bb' },
            { n: '5', label: 'Keep going for about 2 minutes, or until the edge comes off', note: '\u2713' },
          ],
          footnote: 'You are not trying to make the anxiety vanish instantly — you are turning the volume down. Even dropping it a few notches is the exercise working.',
        },
      ]}
      closing={{
        title: 'Take the edge off — right now',
        body: 'No account, no download. Press the button and follow the orb; the long exhale does the work.',
      }}
      disclaimer="This page is general education, not medical or psychological advice, and it does not diagnose or treat any condition. Breathing and meditation can ease everyday anxiety but are not a substitute for professional care, therapy, or prescribed medication — never change medication on your own. If anxiety is severe, persistent, or affecting your daily life, please speak with a doctor or mental-health professional."
      faqs={[
        { q: 'Can meditation really help with anxiety?', a: 'Yes, for everyday anxiety. Slow, breath-focused meditation activates the body\u2019s rest response through a longer exhale, which lowers heart rate and adrenaline, and it gives anxious attention somewhere to rest. It is a well-supported self-help tool — not a cure for an anxiety disorder, which needs professional care.' },
        { q: 'How do I meditate when I feel anxious?', a: 'Sit or lie down, press start, and breathe with the orb using a longer exhale than inhale (try 4 in, 6 out). Rest your attention on the out-breath. When a worry pulls you away, label it "thinking" and come back. Two minutes is enough to take the edge off.' },
        { q: 'What if meditating makes my anxiety worse?', a: 'For some people — especially with a panic or trauma history — focusing on the breath can heighten anxiety. If that happens, switch your anchor to ambient sound or the feeling of your feet while still letting the orb pace your breathing, and consider working with a therapist experienced in this.' },
        { q: 'How long before I feel calmer?', a: 'A long, slow exhale can start calming the nervous system within 60 to 90 seconds, and two minutes is often enough to take the sharp edge off. The aim is to turn the volume down, not to switch anxiety off completely.' },
        { q: 'Is this a replacement for therapy or medication?', a: 'No. It is a helpful tool you can use any time, but it does not replace therapy, counselling, or prescribed medication. If anxiety is frequent or overwhelming, use this alongside professional help rather than instead of it.' },
      ]}
      related={[
        { label: 'Meditate online (overview)', href: '/meditation' },
        { label: 'Breathing exercises for anxiety', href: '/breathing/anxiety' },
        { label: 'The physiological sigh', href: '/breathing/physiological-sigh' },
        { label: 'Fight-or-flight explained', href: '/science/fight-or-flight' },
        { label: 'Meditation for beginners', href: '/meditation/beginners' },
        { label: 'Browse all guides', href: '/learn' },
      ]}
    />
  );
}
