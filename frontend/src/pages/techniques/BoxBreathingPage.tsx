// src/pages/techniques/BoxBreathingPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import Footer from '../../components/Footer';
import ThemeBackground from '../../components/ThemeBackground';
import PageSEO from '../../components/PageSEO';
import { useThemeStyles } from '../../hooks/useThemeStyles';

function TechCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  const ts = useThemeStyles();
  return (
    <div className="flex gap-3 p-4 rounded-2xl"
      style={{
        backgroundColor: ts.cardBg,
        border: `1px solid ${ts.border}`,
      }}>
      <span className="t-heading flex-shrink-0">{icon}</span>
      <div>
        <p className="t-body font-medium mb-1" style={{ color: ts.textPrimary }}>
          {title}
        </p>
        <p className="t-caption leading-relaxed" style={{ color: ts.textMuted }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

function Step({ n, label, secs, color }: { n: string; label: string; secs: string; color: string }) {
  const ts = useThemeStyles();
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl"
      style={{
        backgroundColor: ts.cardBg,
        border: `1px solid ${ts.border}`,
      }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white t-body"
        style={{ background: color }}>
        {n}
      </div>
      <div className="flex-1">
        <p className="t-body font-medium" style={{ color: ts.textPrimary }}>
          {label}
        </p>
      </div>
      <span className="text-2xl font-light tabular-nums flex-shrink-0" style={{ color }}>
        {secs}
      </span>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  const ts = useThemeStyles();
  return (
    <h2 className="t-heading font-medium" style={{ color: ts.textPrimary }}>
      {children}
    </h2>
  );
}

export default function BoxBreathingPage() {
  const ts = useThemeStyles();
  return (
    <div className="relative flex flex-col min-h-screen font-montserrat">
      <PageSEO
        title="Box Breathing — 4-4-4-4 Technique for Focus & Stress Relief"
        description="Learn Box Breathing: inhale 4s, hold 4s, exhale 4s, hold 4s. Used by Navy SEALs and athletes to reduce stress and sharpen focus. Try it free online."
        canonical="/breathing/box-breathing"
      />
      <ThemeBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />

        <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 flex flex-col gap-10">

          {/* Hero */}
          <div className="flex flex-col gap-3">
            <span className="t-label tracking-[0.3em] uppercase border px-4 py-1.5 rounded-full w-fit"
              style={{
                color: ts.textMuted,
                borderColor: ts.border,
              }}>
              Breathing Technique
            </span>
            <h1 className="text-3xl sm:text-5xl font-light tracking-wide leading-tight" style={{ color: ts.textPrimary }}>
              Box Breathing<br />
              <span style={{ color: ts.accent }}>4-4-4-4 Technique</span>
            </h1>
            <p className="t-body leading-relaxed max-w-xl" style={{ color: ts.textMuted }}>
              The same breathing method used by Navy SEALs and elite athletes to stay calm under extreme pressure. Four equal phases, four seconds each — simple, powerful, and easy to remember when your mind is anything but calm.
            </p>
            <Link to="/breathing"
              className="flex items-center gap-2 px-8 py-3.5 rounded-full text-white font-medium w-fit transition-all hover:shadow-[0_0_28px_rgba(58,130,247,0.45)] hover:scale-105"
              style={{ background: ts.btnGradient }}>
              🌬 Try Box Breathing now
            </Link>
          </div>

          {/* What it is */}
          <div className="flex flex-col gap-3">
            <SectionHeading>What Box Breathing Is</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Box breathing — also called <strong style={{ color: ts.textPrimary }}>square breathing</strong>, four-square breathing, or <strong style={{ color: ts.textPrimary }}>tactical breathing</strong> — is a technique where all four parts of the breath are the same length: inhale, hold, exhale, hold, four seconds each. Picture tracing the four sides of a square, one side per phase.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              The equal counts are the whole point. Nothing is rushed and nothing is forced, and the two holds give your body a moment to rebalance the oxygen and carbon dioxide in your blood. That quiet balance is the signal your brain reads as "the emergency is over" — which is why a technique this plain can settle you so quickly.
            </p>
          </div>

          {/* Pattern visual */}
          <div className="flex flex-col gap-3">
            <SectionHeading>The Pattern</SectionHeading>
            <Step n="1" label="Inhale through your nose" secs="4s" color="#3A82F7" />
            <Step n="2" label="Hold — lungs full" secs="4s" color="#7AC4FF" />
            <Step n="3" label="Exhale through your mouth" secs="4s" color="#1A5FCC" />
            <Step n="4" label="Hold — lungs empty" secs="4s" color="#4A9EFF" />
            <p className="t-caption px-1" style={{ color: ts.textMuted }}>
              Repeat 4–6 cycles. One full cycle takes 16 seconds, so a single round is a little over a minute.
            </p>
          </div>

          {/* How to practice */}
          <div className="flex flex-col gap-3">
            <SectionHeading>How to Practice It</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Sit upright with your shoulders loose and both feet on the floor — tall spine, open chest, so the breath has room. You can do it anywhere: at your desk, in the car before you drive off (parked, not moving), backstage, or lying in bed. Breathe into your belly rather than your upper chest; your stomach should rise on the inhale, not your shoulders.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Count slowly and evenly. If four seconds feels like a strain at first, start with a three-count box (3-3-3-3) and grow into four. The holds should feel like a gentle pause, never like holding your breath underwater. Start with four cycles and stop there — consistency matters far more than pushing for a long session.
            </p>
            <p className="t-caption leading-relaxed px-1" style={{ color: ts.textMuted }}>
              Prefer not to count? Our animated orb expands and contracts through each phase, so you just follow the circle instead of watching a clock.
            </p>
          </div>

          {/* Science */}
          <div className="flex flex-col gap-3">
            <SectionHeading>Why It Works</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Box breathing works by directly influencing your autonomic nervous system. Slow, deliberate breathing with gentle holds nudges you out of the sympathetic "fight-or-flight" state and into the parasympathetic "rest-and-digest" state, largely through the <strong style={{ color: ts.textPrimary }}>vagus nerve</strong>, which slows your heart rate and calms the body's alarm circuitry.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Research on slow, rhythmic breathing at roughly 4–6 breaths per minute links it to higher <strong style={{ color: ts.textPrimary }}>heart rate variability (HRV)</strong> — a marker associated with stress resilience and emotional regulation. The brief holds also gently raise your tolerance to carbon dioxide, which over time makes your breathing feel calmer and less hungry for air under stress.
            </p>
            <p className="t-caption leading-relaxed px-1" style={{ color: ts.textMuted }}>
              Curious about the mechanism? See <Link to="/science/vagus-nerve" style={{ color: ts.accent }}>the vagus nerve</Link> and <Link to="/science/slow-breathing" style={{ color: ts.accent }}>the science of slow breathing</Link>.
            </p>
          </div>

          {/* How long */}
          <div className="flex flex-col gap-3">
            <SectionHeading>How Long Until You Feel It</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Most people notice the first shift — shoulders dropping, jaw unclenching, the mental noise turning down — within three or four cycles, roughly a minute. That is the acute, in-the-moment effect, and it is reliable enough that emergency responders use it on the job.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              The deeper benefit is cumulative. Practising a few minutes a day for two to four weeks tends to lower your resting level of tension, so you start from a calmer baseline and recover faster when something does spike. Think of the one-minute version as first aid and the daily habit as training.
            </p>
          </div>

          {/* Use cases */}
          <div className="flex flex-col gap-3">
            <SectionHeading>Best For</SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TechCard icon="🎯" title="Focus & concentration" desc="Use before deep work, exams, or any task that needs sustained attention — it clears the mental clutter so you can start settled." />
              <TechCard icon="😰" title="Stress & anxiety" desc="Takes the edge off the stress response within a minute or two — a fast, portable reset you can do without anyone noticing." />
              <TechCard icon="⚡" title="Pre-performance" desc="Athletes, speakers, and executives use it backstage or in the locker room to steady the nerves and enter a flow state." />
              <TechCard icon="😴" title="Better sleep prep" desc="A few minutes before bed lowers heart rate and quiets a racing mind — though for sleep specifically, 4-7-8 is often better." />
            </div>
          </div>

          {/* Common mistakes */}
          <div className="flex flex-col gap-3">
            <SectionHeading>Common Mistakes</SectionHeading>
            <div className="flex flex-col gap-3">
              {[
                { t: 'Forcing the holds', d: 'Straining to lock your breath defeats the purpose — it re-triggers the stress you are trying to calm. The holds should feel like a soft pause.' },
                { t: 'Breathing into the chest', d: 'If only your shoulders move, you are shallow-breathing. Let the belly expand first so the diaphragm does the work.' },
                { t: 'Rushing the count', d: 'Speeding up to "get it over with" keeps you aroused. If anything, count a touch slower than feels natural.' },
                { t: 'Only using it in a crisis', d: 'Box breathing works best as a daily habit. Practising when you are calm builds the reflex so it is there when you are not.' },
              ].map(({ t, d }) => (
                <div key={t} className="flex gap-3 p-4 rounded-2xl"
                  style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}>
                  <span className="t-body flex-shrink-0" style={{ color: ts.accent }}>✕</span>
                  <div>
                    <p className="t-body font-medium mb-1" style={{ color: ts.textPrimary }}>{t}</p>
                    <p className="t-caption leading-relaxed" style={{ color: ts.textMuted }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Variations */}
          <div className="flex flex-col gap-3">
            <SectionHeading>Variations &amp; How to Progress</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Once 4-4-4-4 feels easy, lengthen the box to <strong style={{ color: ts.textPrimary }}>5-5-5-5</strong> or <strong style={{ color: ts.textPrimary }}>6-6-6-6</strong>. Longer equal counts slow you toward six breaths a minute — the territory of{' '}
              <Link to="/breathing/coherent" style={{ color: ts.accent }}>coherent breathing</Link>, where the calming effect on HRV is strongest.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              If the holds ever feel stressful, drop them and simply match your inhale and exhale (equal in, equal out). And if your real goal is sleep rather than steady alertness, a doubled exhale works better —{' '}
              <Link to="/breathing/box-vs-4-7-8" style={{ color: ts.accent }}>see how box breathing compares to 4-7-8</Link>.
            </p>
          </div>

          {/* Origin */}
          <div className="flex flex-col gap-3">
            <SectionHeading>Where It Comes From</SectionHeading>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Equal-count breathing is ancient — it echoes the measured breath of yogic <em>pranayama</em>. The modern name "box breathing" and its reputation for staying sharp under pressure were popularized by <strong style={{ color: ts.textPrimary }}>Mark Divine</strong>, a retired U.S. Navy SEAL Commander, who taught it as "tactical breathing" for keeping a clear head in high-stakes moments.
            </p>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>
              Today it is a standard tool in the military, emergency services, and sports psychology — not because it is exotic, but because it is simple enough to remember when adrenaline has hijacked everything else.
            </p>
          </div>

          {/* FAQ */}
          <div className="flex flex-col gap-4">
            <SectionHeading>Common Questions</SectionHeading>
            {[
              { q: 'How many cycles should I do?', a: 'Start with 4 cycles (about a minute). As you get comfortable, work up to 8–10. Most people feel a shift within 2–3 cycles.' },
              { q: 'Is box breathing good for anxiety?', a: 'Yes — the equal counts and gentle holds steady the nervous system and give a racing mind something simple to hold onto. During a panic attack, favour a longer, slower exhale and ease off the holds if they feel intense.' },
              { q: 'Box breathing vs deep breathing — what\u2019s the difference?', a: '"Deep breathing" just means fuller breaths. Box breathing adds structure — equal timing and two holds — which makes it more repeatable and a bit more powerful for calming the stress response.' },
              { q: 'Can I do it lying down?', a: 'Absolutely. Lying down is great for sleep prep. Sitting upright is better when you want to feel calm but alert, like before focused work.' },
              { q: 'How often should I practise?', a: 'Daily practice compounds. Even 5 minutes in the morning tends to lower your baseline tension over 2–4 weeks.' },
              { q: 'Does box breathing lower blood pressure?', a: 'Slow breathing can produce a modest, short-term drop in blood pressure for many people, but it is not a treatment. If you manage hypertension, keep following your doctor\u2019s guidance.' },
              { q: 'Is it safe for everyone?', a: 'It is safe for most people. If you have a respiratory condition like asthma, or you are pregnant, check with your doctor first, keep the holds short, and never practise while driving.' },
            ].map(({ q, a }) => (
              <div key={q} className="p-4 rounded-2xl"
                style={{
                  backgroundColor: ts.cardBg,
                  border: `1px solid ${ts.border}`,
                }}>
                <p className="t-body font-medium mb-2" style={{ color: ts.textPrimary }}>
                  {q}
                </p>
                <p className="t-caption leading-relaxed" style={{ color: ts.textMuted }}>
                  {a}
                </p>
              </div>
            ))}
          </div>

          {/* Safety note */}
          <p className="t-caption leading-relaxed px-1" style={{ color: ts.textMuted }}>
            Breathe is a wellness tool, not medical advice. Breathing techniques are safe for most people, but if you feel dizzy or lightheaded, stop and breathe normally. If you have a heart or respiratory condition, are pregnant, or have concerns, speak with a healthcare professional.
          </p>

          {/* CTA */}
          <div className="flex flex-col items-center gap-4 py-8 rounded-3xl px-6 text-center"
            style={{
              backgroundColor: ts.cardBg,
              border: `1px solid ${ts.border}`,
            }}>
            <p className="t-heading font-light" style={{ color: ts.textPrimary }}>
              Ready to try it?
            </p>
            <p className="t-body" style={{ color: ts.textMuted }}>
              Our animated orb guides you through each phase. No counting, no distractions.
            </p>
            <Link to="/breathing"
              className="px-10 py-4 rounded-full text-white font-medium transition-all hover:shadow-[0_0_28px_rgba(58,130,247,0.45)] hover:scale-105"
              style={{ background: ts.btnGradient }}>
              🌬 Start Box Breathing — Free
            </Link>
            <p className="t-caption" style={{ color: ts.textMuted }}>
              No account needed · Works in any browser
            </p>
          </div>

          {/* Related */}
          <div className="flex flex-col gap-3">
            <p className="t-label tracking-[0.25em] uppercase" style={{ color: ts.textMuted }}>
              Other techniques
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Coherent Breathing', href: '/breathing/coherent' },
                { label: '4-7-8 for Sleep', href: '/breathing/4-7-8' },
                { label: 'Box Breathing vs 4-7-8', href: '/breathing/box-vs-4-7-8' },
                { label: 'The Physiological Sigh', href: '/breathing/physiological-sigh' },
                { label: 'Breathing for Anxiety', href: '/breathing/anxiety' },
              ].map(({ label, href }) => (
                <Link key={href} to={href}
                  className="px-4 py-2 rounded-xl t-caption transition-all"
                  style={{
                    color: ts.accent,
                    border: `1px solid ${ts.border}`,
                  }}>
                  {label} →
                </Link>
              ))}
            </div>
          </div>

        </main>

        <Footer />
      </div>
    </div>
  );
}
