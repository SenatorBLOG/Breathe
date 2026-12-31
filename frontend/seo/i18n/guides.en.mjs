// English guides kept as data, same structure as guides.ru.mjs. The other
// English guides are pages in src/pages.
const DISCLAIMER = 'Breathe is a wellness tool, not medical advice. If you feel dizzy, stop and breathe normally. If you have a heart or lung condition, are pregnant, or have panic attacks, check with your doctor first.';

export default {
  '/breathing/4-7-8': {
    eyebrow: 'Sleep & Calm',
    titleTop: '4-7-8 breathing',
    titleAccent: 'for sleep and calm',
    intro: 'Inhale for four, hold for seven, exhale for eight. The long exhale helps the body slow down, which is why many people do it in bed. Lie back, press the button and follow the orb.',
    seo: {
      title: '4-7-8 Breathing for Sleep: How to Do It, With a Free Guide',
      description: 'How to do 4-7-8 breathing to relax and fall asleep more easily: inhale 4, hold 7, exhale 8. Step by step, common mistakes, what to expect, and a free visual guide.',
      canonical: '/breathing/4-7-8',
    },
    ctaLabel: 'Try 4-7-8 now — free',
    preset: { inhale: 4, hold: 7, exhale: 8, pause: 1 },
    presetName: '4-7-8 Breathing',
    sections: [
      { heading: 'How to do it', steps: [
        { n: '1', label: 'Inhale quietly through your nose', note: '4s' },
        { n: '2', label: 'Hold your breath', note: '7s' },
        { n: '3', label: 'Exhale slowly and fully through your mouth', note: '8s' },
      ], footnote: 'Do three or four rounds. The ratio matters more than the exact seconds: the exhale is twice as long as the inhale.' },
      { heading: 'Where it comes from', paragraphs: [
        'The 4-7-8 pattern was made popular by Dr. Andrew Weil, an American physician, who based it on pranayama, the breathing practices of yoga.',
        'You will see promises online that it puts you to sleep in 60 seconds. There is no solid evidence for that. What is better supported is simpler: slow breathing with a long exhale helps many people calm down, and it is easier to fall asleep when you are calm. The mechanism is explained in <a href="/science/slow-breathing">why slow breathing calms you</a>.',
      ] },
      { heading: 'When to try it', cards: [
        { icon: '🌙', title: 'You cannot fall asleep', desc: 'Do it lying down, eyes closed, lights off.' },
        { icon: '💭', title: 'Your thoughts keep looping', desc: 'Counting takes up attention and leaves less room for worry.' },
        { icon: '⏰', title: 'You woke up at 3am', desc: 'Dim the screen, do three rounds, then put the phone away.' },
        { icon: '🧘', title: 'After a hard day', desc: 'A clear line between work and the evening.' },
      ] },
      { heading: 'If seven seconds is too long', paragraphs: [
        'Count faster, but keep the ratio. For example 2-3.5-4: two seconds in, three and a half held, four out. The pace slows down by itself with practice.',
        'If holding your breath makes you uneasy, skip the hold. In for four and out for eight is calming too.',
      ] },
      { heading: 'Common mistakes', cards: [
        { icon: '✕', title: 'Too many rounds at first', desc: 'Four is enough for a beginner. Doing much more can make you dizzy.' },
        { icon: '✕', title: 'Using it before something important', desc: 'It can make you sleepy. Box breathing is better for calm focus.' },
        { icon: '✕', title: 'Checking whether you are asleep yet', desc: 'Aim to relax. Sleep follows in its own time.' },
        { icon: '✕', title: 'Expecting a miracle on night one', desc: 'Give it a week or two of evening practice.' },
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: 'Does 4-7-8 breathing really help you sleep?', a: 'It helps many people relax before bed, but it is not a sleeping pill or a treatment for insomnia. If you have slept badly for several weeks, talk to your doctor.' },
      { q: 'How many times should I repeat it?', a: 'Three or four rounds. One round takes 19 seconds, so the whole thing is a little over a minute.' },
      { q: 'Can I do 4-7-8 during the day?', a: 'Yes, when you need to calm down. It can make you drowsy, so never do it while driving.' },
      { q: 'Is 4-7-8 or box breathing better for sleep?', a: 'Most people pick 4-7-8 for sleep because of the long exhale. Box breathing (4-4-4-4) suits calm alertness better.' },
      { q: 'Why do I feel dizzy?', a: 'Usually from breathing too deeply or too fast. Stop, breathe normally, and next time go softer and count faster.' },
    ],
    related: [
      { label: 'Box breathing vs 4-7-8', href: '/breathing/box-vs-4-7-8' },
      { label: 'Racing thoughts at 3am', href: '/breathing/racing-thoughts' },
      { label: 'Breathwork for deep sleep', href: '/sleep/breathwork-for-deep-sleep' },
      { label: 'Box breathing', href: '/breathing/box-breathing' },
      { label: 'Breathing for anxiety', href: '/breathing/anxiety' },
    ],
  },

  '/breathing/anxiety': {
    eyebrow: 'Anxiety Relief',
    titleTop: 'Breathing exercises for anxiety:',
    titleAccent: 'three simple ones',
    intro: 'When you are anxious, your breathing gets fast and shallow, and that makes the anxiety worse. You can break the loop by slowing your exhale. Here are three exercises you can do right now, with a guide on the screen.',
    seo: {
      title: 'Breathing Exercises for Anxiety: 3 Techniques You Can Do Now',
      description: 'Three breathing exercises for anxiety and stress: belly breathing, box breathing and 4-7-8. Which one to use for panic, before a talk, or at night. Free, no sign-up.',
      canonical: '/breathing/anxiety',
    },
    ctaLabel: 'Start breathing now — free',
    preset: { inhale: 4, hold: 0, exhale: 6, pause: 2 },
    presetName: 'Belly Breathing',
    notice: { title: 'If it may not be anxiety', body: 'Chest pain, fainting or severe shortness of breath need urgent care: call emergency services. If you feel overwhelmed or think about harming yourself, call a local crisis line or someone you trust.' },
    sections: [
      { heading: 'Start here, right now', steps: [
        { n: '1', label: 'Put a hand on your belly and drop your shoulders' },
        { n: '2', label: 'Inhale through your nose, belly rises', note: '4s' },
        { n: '3', label: 'Exhale slowly, belly falls', note: '6s' },
        { n: '4', label: 'Wait a moment, then inhale again', note: '2s' },
      ], footnote: 'This is belly breathing, the simplest of the three. Keep going for two or three minutes.' },
      { heading: 'Why a longer exhale helps', paragraphs: [
        'Your heart beats a little faster when you inhale and a little slower when you exhale. When the exhale is longer, the slower part wins and the body gradually settles. More on this in <a href="/science/fight-or-flight">fight-or-flight explained</a>.',
        'It does not switch anxiety off, and it does not have to. The goal is smaller: bring the tension down enough that you can think and act again.',
      ] },
      { heading: 'The three exercises', cards: [
        { icon: '🌊', title: 'Belly breathing, 4-0-6-2', desc: 'No hold after the inhale. The best choice for panic and for beginners.' },
        { icon: '⬜', title: 'Box breathing, 4-4-4-4', desc: 'An even count helps you collect yourself before a meeting or an exam.' },
        { icon: '🌙', title: '4-7-8 breathing', desc: 'The long exhale is good in the evening. During the day it can make you sleepy.' },
      ] },
      { heading: 'Which one to choose', cards: [
        { icon: '⚡', title: 'Panic attack', desc: 'Belly breathing. Do not hold your breath, just make the exhale longer.' },
        { icon: '🎤', title: 'Before public speaking', desc: 'Five rounds of box breathing a few minutes before you go on.' },
        { icon: '✈️', title: 'Fear of flying', desc: 'Belly breathing or 4-7-8 with your eyes closed, in your seat.' },
        { icon: '🌃', title: 'Anxiety at night', desc: 'Three or four rounds of 4-7-8 in bed.' },
      ] },
      { heading: 'When breathing is not enough', paragraphs: [
        'If anxiety has made life harder for more than two weeks, panic attacks keep coming back, or you avoid everyday things, see a doctor or a therapist. Anxiety disorders respond well to treatment, and breathing can sit alongside it.',
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: 'How fast does breathing calm anxiety?', a: 'Many people notice a first change within a minute or two. If you do not, keep going a little longer without judging each breath.' },
      { q: 'How should I breathe during a panic attack?', a: 'Without holds: an easy inhale through the nose and a long exhale, as if blowing through a straw. Put your feet on the floor and name a few things you can see. A panic attack is awful, but it passes.' },
      { q: 'Why does focusing on my breath make me feel worse?', a: 'It can happen when you breathe too deeply or watch yourself too closely. Breathe softer, or switch to another anchor: sounds around you, your feet on the ground, walking.' },
      { q: 'How often should I practise?', a: 'A little every day beats a lot once a week. Five minutes is enough, and then it comes naturally when you need it.' },
      { q: 'Does it replace medication or therapy?', a: 'No. Do not change a prescribed treatment without your doctor.' },
    ],
    related: [
      { label: 'The physiological sigh', href: '/breathing/physiological-sigh' },
      { label: 'Belly breathing', href: '/breathing/belly-breathing' },
      { label: 'Before public speaking', href: '/breathing/public-speaking' },
      { label: 'Meditation for anxiety', href: '/meditation/anxiety' },
      { label: 'Box breathing', href: '/breathing/box-breathing' },
      { label: '4-7-8 breathing', href: '/breathing/4-7-8' },
    ],
  },

  '/breathing/wim-hof': {
    eyebrow: 'Energy',
    titleTop: 'Wim Hof breathing',
    titleAccent: 'step by step',
    intro: 'Thirty deep breaths, a long hold with empty lungs, one recovery breath. It is the most intense technique on this site: many people feel awake and tingly after it. Read the safety note first, then follow the orb.',
    seo: {
      title: 'Wim Hof Breathing: How to Do It Step by Step, Safely',
      description: 'How to do Wim Hof breathing: 30 deep breaths, a breath hold, a 15-second recovery breath, 3 rounds. What it feels like, what studies show, who should avoid it. Free guide.',
      canonical: '/breathing/wim-hof',
    },
    ctaLabel: 'Try Wim Hof now — free',
    preset: { inhale: 2, hold: 1, exhale: 2, pause: 1 },
    presetName: 'Wim Hof Method',
    notice: { title: 'Safety first', body: '<strong>Never do this in or near water, in the bath, while driving or standing up.</strong> You can faint without warning, and people have drowned. Skip it if you are pregnant, or have epilepsy, heart disease, high blood pressure or a history of fainting.' },
    sections: [
      { heading: 'How to do one round', steps: [
        { n: '1', label: 'Sit or lie down somewhere soft and safe' },
        { n: '2', label: 'Take 30 deep breaths: full inhale, relaxed exhale', note: '~2 min' },
        { n: '3', label: 'After the last exhale, hold with empty lungs until you want to breathe', note: '30–90s' },
        { n: '4', label: 'Inhale fully and hold, then let go', note: '15s' },
      ], footnote: 'Do three rounds. The hold usually gets longer from round to round. Do not chase a number: breathe as soon as your body asks.' },
      { heading: 'What you will feel', paragraphs: [
        'Tingling in the hands and face, light-headedness and a warm rush are common. They come from breathing out a lot of carbon dioxide, not from extra oxygen: your blood is almost fully loaded with oxygen even at rest.',
        'Low carbon dioxide is also why the breath hold feels so easy. The urge to breathe arrives late, and that is exactly what makes the technique dangerous in water. If your hands cramp or you feel faint, stop and breathe normally.',
      ] },
      { heading: 'What studies show', paragraphs: [
        'The best-known study was published in <em>PNAS</em> in 2014. Volunteers trained in the method were injected with a bacterial toxin. They released more adrenaline, had lower levels of inflammatory markers and fewer flu-like symptoms than the untrained group.',
        'That is interesting, but it is not proof that the method prevents illness. The group was small, and it trained in cold exposure and meditation as well as breathing. A 2024 review in <em>PLOS ONE</em> looked at eight trials: the results on inflammation were promising, but the quality of the evidence was low.',
      ] },
      { heading: 'When to use it', cards: [
        { icon: '☀️', title: 'In the morning', desc: 'On an empty stomach, before breakfast. It wakes you up.' },
        { icon: '⚡', title: 'When you feel flat', desc: 'One round, sitting down, instead of another coffee.' },
        { icon: '🌙', title: 'Not before sleep', desc: 'It is stimulating. In the evening choose 4-7-8 or slow breathing.' },
        { icon: '😰', title: 'Not during panic', desc: 'Fast breathing can make panic worse. Use a long, slow exhale instead.' },
      ] },
      { heading: 'Common mistakes', cards: [
        { icon: '✕', title: 'Doing it in the shower or bath', desc: 'Keep breathing practice and water fully apart, cold plunges included.' },
        { icon: '✕', title: 'Competing with the clock', desc: 'A longer hold is not a better session.' },
        { icon: '✕', title: 'Forcing the exhale', desc: 'Breathe in fully, then simply let go.' },
        { icon: '✕', title: 'Standing up straight after', desc: 'Stay seated for a minute or two until your head is clear.' },
      ] },
      { heading: 'Breathing is one part of the method', paragraphs: [
        'The full method, created by the Dutch athlete Wim Hof, combines breathing, cold exposure and commitment. Breathe is an independent app and is not connected with Wim Hof or his company. If you are curious about the cold part, read <a href="/breathing/cold-exposure">how to breathe in cold water</a> first.',
      ] },
    ],
    disclaimer: DISCLAIMER,
    faqs: [
      { q: 'How often should I do Wim Hof breathing?', a: 'Once a day is plenty. If you are new, start with one round and see how you feel before adding more.' },
      { q: 'How long should I hold my breath?', a: 'Until you feel a clear urge to breathe. For beginners that is often between 30 and 90 seconds. There is no target.' },
      { q: 'Is Wim Hof breathing dangerous?', a: 'For most healthy people it is fine when done sitting or lying down in a safe place. The real danger is fainting, so never do it in water or while driving, and check with a doctor if you have any health condition.' },
      { q: 'Why do my hands tingle?', a: 'Fast deep breathing lowers carbon dioxide in the blood. That causes tingling and light-headedness. It passes within minutes when you breathe normally.' },
      { q: 'Does it help with anxiety?', a: 'It is stimulating and can feel like a panic attack to some people. For anxiety, slow breathing with a long exhale is the safer choice.' },
    ],
    related: [
      { label: 'Ice baths and cold water', href: '/breathing/cold-exposure' },
      { label: 'Breath holds and CO2 tolerance', href: '/breathing/breath-hold' },
      { label: 'Morning breathing ritual', href: '/breathing/morning-ritual' },
      { label: 'Box breathing', href: '/breathing/box-breathing' },
      { label: 'Breathing for anxiety', href: '/breathing/anxiety' },
    ],
  },
};
