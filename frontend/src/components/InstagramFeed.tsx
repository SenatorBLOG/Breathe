// The latest Instagram posts as a feed that turns at the pace of a breath.
//
// Built without Instagram's embed script: posts come from our API (see
// api/services/instagram.js) or from the list bundled with the site. One CSS
// animation, the orb, is the clock: each finished breath turns one slide, and
// pausing the animation pauses everything. A reel guides its own breathing, so
// the orb rests while it plays and the ring shows how much is left.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';
import { INSTAGRAM_URL } from '../config/social';
import { useLocalePath } from '../hooks/useLocalePath';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { BUNDLED_POSTS, captionTitle, mergeFeed, ringOffset, type FeedPost } from '../utils/instagramFeed';
import '../styles/instagram.css';

const SOURCE_URL = 'https://github.com/SenatorBLOG/Breathe/blob/new/frontend/src/components/InstagramFeed.tsx';
/** A long carousel shows this many slides by itself, then the feed moves on. */
const AUTO_SLIDES = 3;
const SWIPE_PX = 40;

const ratio = (p: FeedPost) => (p.kind === 'reel' ? 9 / 16 : 4 / 5);

/** Places a card on the arc. Units are card heights, so nothing is measured. */
function cardStyle(posts: FeedPost[], index: number, active: number): CSSProperties {
  const d = ringOffset(index, active, posts.length);
  const side = Math.sign(d);
  const near = Math.abs(d) <= 1;
  const x = side * (ratio(posts[active]) / 2 + ratio(posts[index]) * 0.42 + (near ? 0 : 0.5));
  return {
    aspectRatio: String(ratio(posts[index])),
    zIndex: 10 - Math.abs(d),
    opacity: near ? 1 : 0,
    pointerEvents: near ? undefined : 'none',
    visibility: near ? undefined : 'hidden',
    ['--x' as string]: x,
    ['--tilt' as string]: `${side * -26}deg`,
    ['--s' as string]: d === 0 ? 1 : 0.84,
  };
}

export default function InstagramFeed() {
  const { t, i18n } = useTranslation();
  const ts = useThemeStyles();
  const localePath = useLocalePath();

  const [posts, setPosts] = useState(BUNDLED_POSTS);
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [breath, setBreath] = useState(0);

  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const post = posts[active];
  const running = playing && inView;
  const reelOpen = post.kind === 'reel' && Boolean(post.slides[0].video);
  const english = (i18n.language || 'en').startsWith('en');
  const title = (p: FeedPost) => {
    if (p.titleKey) return t(`instagram.posts.${p.titleKey}`);
    if (p.techniqueKey && !english) return t(p.techniqueKey);
    return captionTitle(p.caption ?? '') || t('instagram.title');
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // The live list is asked for once, when the block is first on screen.
  useEffect(() => {
    if (!seen) return;
    let alive = true;
    api.get('/instagram')
      .then(({ data }) => {
        if (!alive || !data?.items?.length) return;
        setPosts(mergeFeed(data.items));
        setActive(0);
        setSlide(0);
      })
      .catch(() => { /* the bundled posts stay */ });
    return () => { alive = false; };
  }, [seen]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = !sound;
    if (running) v.play().catch(() => { /* the browser wants a tap first */ });
    else v.pause();
  }, [running, sound, active, seen, posts]);

  const open = useCallback((index: number) => {
    setActive(((index % posts.length) + posts.length) % posts.length);
    setSlide(0);
  }, [posts.length]);

  /** Next or previous slide, then the next or previous post. */
  const step = useCallback((dir: 1 | -1) => {
    const next = slide + dir;
    if (next >= 0 && next < post.slides.length) setSlide(next);
    else open(active + dir);
  }, [slide, post, active, open]);

  /** Anything the visitor does starts a fresh breath, so the feed never jumps right after. */
  const manual = (fn: () => void) => { fn(); setBreath((n) => n + 1); };

  const onBreath = () => {
    if (slide + 1 >= AUTO_SLIDES) open(active + 1);
    else step(1);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      manual(() => step(e.key === 'ArrowRight' ? 1 : -1));
    }
  };
  const onPointerDown = (e: PointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY }; swiped.current = false; };
  const onPointerUp = (e: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
    swiped.current = true;
    manual(() => step(dx < 0 ? 1 : -1));
  };

  const date = new Date(post.publishedAt).toLocaleDateString(i18n.language || 'en', { month: 'long', day: 'numeric' });
  const ghost = { color: ts.textSecondary, border: `1px solid ${ts.border}`, backgroundColor: ts.cardBg };

  return (
    <section
      ref={root}
      className="igf"
      data-running={running}
      data-reel={reelOpen}
      aria-labelledby="igf-title"
      style={{ ['--igf-accent' as string]: ts.accent }}
    >
      <header className="igf-head">
        <h2 id="igf-title" style={{ color: ts.textPrimary }}>{t('instagram.feedTitle')}</h2>
        <p className="t-body" style={{ color: ts.textMuted }}>{t('instagram.feedDesc')}</p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="t-body font-medium inline-flex items-center gap-2 py-2" style={{ color: ts.accentLight }}>
          <FaInstagram size={18} aria-hidden="true" />@breatheonline.app
        </a>
      </header>

      <div
        className="igf-stage"
        role="group"
        aria-roledescription="carousel"
        aria-label={t('instagram.title')}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { swipe.current = null; }}
        onClickCapture={(e) => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false; } }}
      >
        <div key={`glow-${breath}`} className="igf-glow" />
        {posts.map((p, i) => {
          const isOpen = i === active;
          const first = p.slides[0];
          return (
            <div key={p.id} className="igf-card" data-open={isOpen} style={cardStyle(posts, i, active)}>
              {p.kind === 'reel' && first.video ? (
                isOpen && seen
                  ? <video ref={video} src={first.video} poster={first.image ?? undefined} playsInline muted preload="metadata" aria-label={title(p)}
                      onTimeUpdate={(e) => {
                        const { currentTime, duration } = e.currentTarget;
                        if (ring.current && duration) ring.current.style.strokeDashoffset = String(100 - (100 * currentTime) / duration);
                      }}
                      onEnded={() => manual(() => open(active + 1))} />
                  : <img src={first.image ?? undefined} alt={title(p)} loading="lazy" draggable={false} />
              ) : (
                <div className="igf-track" style={{ transform: `translateX(${isOpen ? -100 * slide : 0}%)` }}>
                  {(isOpen && seen ? p.slides : p.slides.slice(0, 1)).map((s, n) => (
                    <img
                      key={n}
                      src={s.image ?? undefined}
                      alt={p.slides.length > 1 ? t('instagram.slideOf', { title: title(p), n: n + 1, count: p.slides.length }) : title(p)}
                      aria-hidden={isOpen && n !== slide ? true : undefined}
                      loading="lazy"
                      draggable={false}
                    />
                  ))}
                </div>
              )}

              {!isOpen && (
                <button type="button" className="igf-bring" aria-label={t('instagram.showPost', { title: title(p) })} onClick={() => manual(() => open(i))} />
              )}
              {isOpen && p.slides.length > 1 && (
                <>
                  <div className="igf-marks" aria-hidden="true">{p.slides.map((_, n) => <i key={n} data-on={n <= slide} />)}</div>
                  {slide > 0 && (
                    <button type="button" className="igf-round igf-flip-prev" aria-label={t('instagram.prevSlide')} onClick={() => manual(() => setSlide(slide - 1))}><ChevronLeft size={22} /></button>
                  )}
                  {slide < p.slides.length - 1 && (
                    <button type="button" className="igf-round igf-flip-next" aria-label={t('instagram.nextSlide')} onClick={() => manual(() => setSlide(slide + 1))}><ChevronRight size={22} /></button>
                  )}
                </>
              )}
              {isOpen && p.kind === 'reel' && first.video && (
                <>
                  <button type="button" className="igf-play" aria-label={t(playing ? 'instagram.pause' : 'instagram.play')} onClick={() => setPlaying(!playing)}>
                    {!playing && <span><Play size={28} fill="currentColor" /></span>}
                  </button>
                  <button type="button" className="igf-round igf-sound" aria-label={t(sound ? 'instagram.soundOff' : 'instagram.soundOn')} onClick={() => setSound(!sound)}>
                    {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="igf-controls">
        <button type="button" className="igf-round" style={ghost} aria-label={t('instagram.prevPost')} onClick={() => manual(() => open(active - 1))}><ChevronLeft size={22} /></button>
        <button type="button" className="igf-orb" aria-label={t(playing ? 'instagram.pause' : 'instagram.play')} onClick={() => setPlaying(!playing)}>
          <svg key={`ring-${breath}-${reelOpen}`} className="igf-ring" viewBox="0 0 84 84" aria-hidden="true">
            <circle cx="42" cy="42" r="40" stroke={ts.border} />
            <circle ref={ring} cx="42" cy="42" r="40" pathLength={100} stroke={ts.accentLight} />
          </svg>
          <img key={`orb-${breath}`} src="/instagram/avatar.webp" alt="" width={60} height={60} loading="lazy" onAnimationIteration={onBreath} />
          <span className="igf-orb-icon">{playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}</span>
        </button>
        <button type="button" className="igf-round" style={ghost} aria-label={t('instagram.nextPost')} onClick={() => manual(() => open(active + 1))}><ChevronRight size={22} /></button>
      </div>
      <div key={`phase-${breath}`} className="igf-phase t-body" style={{ color: ts.textSecondary }} aria-hidden="true">
        {reelOpen ? <p>{t('instagram.followReel')}</p> : <><span>{t('instagram.inhale')}</span><span>{t('instagram.exhale')}</span></>}
      </div>

      <div className="igf-info">
        <div>
          <p className="t-caption" style={{ color: ts.textMuted }}>{t(`instagram.kind.${post.kind}`)}, {date}</p>
          <h3 style={{ color: ts.textPrimary }}>{title(post)}</h3>
        </div>
        <div className="igf-actions t-body font-medium">
          {post.action.type === 'practice' ? (
            <Link to="/breathing" state={{ coachPreset: post.action.preset, coachPresetName: post.action.presetName }} className="text-white" style={{ background: ts.btnGradient }}>
              {t('instagram.tryIt')}
            </Link>
          ) : (
            <Link to={localePath(post.action.to)} className="text-white" style={{ background: ts.btnGradient }}>
              {t(post.titleKey ? `instagram.actions.${post.titleKey}` : 'instagram.tryIt')}
            </Link>
          )}
          <a href={post.permalink} target="_blank" rel="noopener noreferrer" style={ghost}>{t('instagram.viewPost')}</a>
        </div>
        <p className="igf-made t-caption" style={{ color: ts.textMuted }}>
          {t('instagram.madeBy')} <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">{t('instagram.seeCode')}</a>
        </p>
      </div>
    </section>
  );
}
