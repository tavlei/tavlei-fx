import React, { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx/game';
import definitions from './effects.json';
import { Stage, castFrom, center, rowTarget, stacked, puzzleScale } from './Stage.jsx';
import { spellKeys, spellKey, spells, blocked, finish, targets, aim, land, startRound, spellExample } from './spells.mjs';
import { seals, startSeal, matchingRows, aimSeal, landSeal, cleared, volley } from './puzzles.mjs';
import { readScores, recordSeal, SealScore, SealStatus, SpellLine } from './Seals.jsx';
import { languages, pickLanguage, labels, message } from './languages.mjs';
import { calendarDay, personalBest, startDaily } from './daily.mjs';
import { DayButton, ShareResult, useToday } from './Daily.jsx';
import './game.css';

const project = 'https://github.com/tavlei/tavlei-fx';
const download = 'https://tavlei.github.io/tavlei-fx/fiber/Tavlei-FX-Rune-Break.zip';
const registry = createRegistry(definitions);
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

// A single game instance owns the FX timeline. No setInterval or parallel renderer.
// StrictMode can mount, dispose and re-mount this component during development.
function Effects({ controller, onReady, onFailure }) {
  const { scene, camera, gl, invalidate, get } = useThree();
  const runtime = useRef(null);
  const remaining = useRef(0);
  useEffect(() => {
    let live = true;
    const fx = createFxWithRegistry({ scene, camera, renderer: gl, registry });
    runtime.current = fx;
    const play = (ref, options) => {
      if (!live) return;
      const handle = fx.play(ref, options);
      remaining.current++;
      handle.onDone(() => {
        remaining.current--;
      });
      invalidate();
      return handle;
    };
    controller.current = (round, hit) => {
      const index = round.casting;
      const spell = spells[index];
      const impact = round.rows || index === round.ward ? spell.impact : blocked;
      const vertical = round.rows && stacked(get().size);
      const world = (point) => (round.rows ? point.map((n) => n * puzzleScale) : point);
      const wand = world(castFrom(vertical));
      const destinations = round.rows
        ? matchingRows(round.rows, index).map((i) => world(rowTarget(i, round, vertical)))
        : [center];
      volley(play, spell.shot, impact, wand, destinations, () => {
        if (!live) return;
        const result = hit();
        if (cleared(result)) play(finish, { at: world([0, 1.46, 0.45]) });
        texturesReady().catch(() => {
          if (live) onFailure();
        });
      });
    };
    onReady();
    return () => {
      live = false;
      controller.current = null;
      runtime.current = null;
      remaining.current = 0;
      fx.dispose();
    };
  }, [gl, scene, camera, controller, invalidate, onFailure, onReady, get]);

  useFrame((_state, delta) => {
    runtime.current?.update(Math.min(delta, 0.08));
    // Keep demand rendering alive through the final particle fade on reduced motion.
    if (remaining.current > 0) invalidate();
  });
  return null;
}
class Fallback extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function webGLAvailable() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
function readBest() {
  try {
    const best = Number(localStorage.getItem('tavlei.runes.best'));
    if (Number.isFinite(best) && best > 0) return best;
  } catch {}
  return null;
}
function Icon({ spell }) {
  return (
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <path fill={spell.color} fillRule="evenodd" d={spell.icon} />
    </svg>
  );
}
// On a portal the game lives in a third-party iframe. Open source links
// in their own tab so the README remains usable without losing the round.
const external = { target: '_blank', rel: 'noopener noreferrer' };

function SpellGuide({ dialog, initial, puzzle, language }) {
  const t = labels[language];
  const [index, setIndex] = useState(initial);
  const [many, setMany] = useState(puzzle);
  const [engine, setEngine] = useState('three');
  const [notice, setNotice] = useState('');
  const [manual, setManual] = useState('');
  const fallback = useRef(null);
  const nonce = useRef(0);
  const example = spellExample(index, engine, many, language);
  const clear = () => {
    nonce.current++;
    setNotice('');
    setManual('');
  };
  useEffect(() => {
    if (!manual || !fallback.current) return;
    fallback.current.focus();
    fallback.current.select();
  }, [manual]);
  const copy = async (value, done) => {
    clear();
    const token = nonce.current;
    try {
      await navigator.clipboard.writeText(value);
      if (nonce.current === token) setNotice(done);
    } catch {
      if (nonce.current !== token) return;
      setManual(value);
      setNotice(t.manual);
    }
  };
  const chosen = spells[index];
  return (
    <dialog ref={dialog} aria-labelledby="example-heading" onClose={clear} className="guide">
      <div className="line">
        <h2 id="example-heading">{t.heading}</h2>
        <button type="button" aria-label={t.close} className="close" onClick={() => dialog.current.close()}>
          ×
        </button>
      </div>
      <p>{many ? t.volley : t.single}</p>
      <div role="group" aria-label={t.spell} className="choices">
        {spells.map((s, i) => (
          <button
            key={s.name}
            style={{ '--tone': s.color }}
            aria-pressed={i === index}
            onClick={() => {
              clear();
              setIndex(i);
            }}
          >
            <Icon spell={s} />
            {t.spellNames[i]}
          </button>
        ))}
      </div>
      <div className="refs">
        <a {...external} href={example.flight}>
          {chosen.shot}
        </a>
        <span aria-hidden="true"> → </span>
        <a {...external} href={example.impact}>
          {chosen.impact}
        </a>
      </div>
      <div role="group" aria-label={t.engine} className="engines">
        {['three', 'unity'].map((k) => (
          <button
            key={k}
            aria-pressed={engine === k}
            onClick={() => {
              clear();
              setEngine(k);
            }}
          >
            {k === 'three' ? 'three.js' : 'Unity C#'}
          </button>
        ))}
      </div>
      <label className="volley">
        <input
          type="checkbox"
          checked={many}
          onChange={(e) => {
            clear();
            setMany(e.target.checked);
          }}
        />
        {t.multi}
      </label>
      <pre>
        <code>{example.source}</code>
      </pre>
      <p>
        {example.setup} {t.damage}
      </p>
      <div className="copy-row">
        <button onClick={() => copy(example.source, t.codeCopied)}>{t.copyCode}</button>
        <button onClick={() => copy(example.instructions, t.taskCopied)}>{t.copyTask}</button>
      </div>
      <div aria-live="polite" className="notice">
        {notice}
      </div>
      {manual && <textarea ref={fallback} readOnly value={manual} aria-label={t.selection} rows={5} />}
      <div className="line">
        <a {...external} href={project + (engine === 'three' ? '#threejs' : '#unity')}>
          {t.runtime}
        </a>
        <a {...external} href={download}>
          {t.starter}
        </a>
        <a {...external} href={project}>
          {t.github} ↗
        </a>
      </div>
    </dialog>
  );
}

const dailyPage = document.body.dataset.start === 'daily';
function initialRound() {
  const query = new URLSearchParams(window.location.search);
  const level = Number(query.get('seal')) - 1;
  if (Number.isInteger(level) && seals[level]) return startSeal(level);
  if (query.has('daily') || (dailyPage && !query.has('sprint')))
    return startDaily(calendarDay(query.get('daily')));
  return startRound();
}

function Language({ language, choose }) {
  return (
    <label className="language" title={labels[language].language}>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" />
        <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
        <path d="M3 12h18" />
      </svg>
      <span aria-hidden="true">{language.toUpperCase()}</span>
      <select
        aria-label={labels[language].language}
        value={language}
        onChange={(event) => choose(event.target.value)}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option value={code} key={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function App() {
  const [language, setLanguage] = useState(() =>
    pickLanguage(new URLSearchParams(window.location.search).get('lang') || navigator.language),
  );
  const t = labels[language];
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  function chooseLanguage(next) {
    setLanguage(next);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', next);
      window.history.replaceState(null, '', url);
    } catch {
      // A sandboxed frame may deny URL changes. Continue with the current board.
    }
  }
  const today = useToday();
  const [round, setRound] = useState(initialRound);
  const [dailyBest, setDailyBest] = useState(() => (round.day ? personalBest(round) : null));
  const [scores, setScores] = useState(readScores);
  const scoresRef = useRef(scores);
  const [hint, showHint] = useState(null);
  const puzzle = Boolean(round.rows);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(() => !webGLAvailable());
  const [still, setStill] = useState(preference.matches);
  const [best, setBest] = useState(readBest);
  const controller = useRef(null);
  const state = useRef(round);
  const replay = useRef(null);
  const guide = useRef(null);
  const openGuide = () => guide.current?.showModal();
  const first = useRef(null);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);
  const over = cleared(round);

  const change = useCallback((next) => {
    state.current = next;
    showHint(null);
    setRound(next);
  }, []);
  const shoot = useCallback(
    (index) => {
      if (!controller.current) return;
      const casting = state.current.rows
        ? aimSeal(state.current, index)
        : aim(state.current, index, performance.now());
      if (casting === state.current) return;
      change(casting);
      controller.current(casting, () => {
        const result = casting.rows ? landSeal(casting) : land(casting, performance.now());
        if (result.day && cleared(result)) {
          const score = personalBest(result, result.history.length);
          setDailyBest((previous) => Math.min(previous ?? Infinity, score));
        } else if (result.rows && cleared(result)) {
          scoresRef.current = recordSeal(scoresRef.current, result);
          setScores(scoresRef.current);
        }
        if (!result.rows && cleared(result)) {
          const personalBest = Math.min(readBest() ?? Infinity, result.seconds);
          setBest(personalBest);
          try {
            localStorage.setItem('tavlei.runes.best', String(personalBest));
          } catch {}
        }
        change(result);
        return result;
      });
    },
    [change],
  );

  useEffect(() => {
    const update = () => setStill(preference.matches);
    preference.addEventListener('change', update);
    const keydown = (e) => {
      if (
        document.querySelector('dialog[open]') ||
        e.target?.isContentEditable ||
        e.target?.matches?.('input, textarea, select')
      )
        return;
      const index = spellKey(e);
      if (index >= 0) shoot(index);
    };
    window.addEventListener('keydown', keydown);
    return () => {
      window.removeEventListener('keydown', keydown);
      preference.removeEventListener('change', update);
    };
  }, [shoot]);
  useEffect(() => {
    if (over) replay.current?.focus({ preventScroll: true });
  }, [over]);
  const select = (level) => {
    if (state.current.casting !== null) return;
    const next =
      level === null ? startRound() : typeof level === 'string' ? startDaily(level) : startSeal(level);
    if (next.day && next.day !== state.current.day) setDailyBest(personalBest(next));
    change(next);
    // Some third-party frames disallow changing history. The game still works there.
    try {
      const url = new URL(window.location.href);
      for (const key of ['seal', 'daily', 'sprint']) url.searchParams.delete(key);
      if (next.day) url.searchParams.set('daily', next.day);
      else if (level !== null) url.searchParams.set('seal', String(level + 1));
      else if (dailyPage) url.searchParams.set('sprint', '1');
      window.history.replaceState(null, '', url);
    } catch {}
    requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  };
  const target = spells[round.ward];
  const showGuide = (puzzle || round.started === null) && ready && !failed;
  const unsolved = scores.indexOf(null);
  const nextSeal = round.level + 1 < seals.length ? round.level + 1 : Math.max(0, unsolved);

  return (
    <main className={puzzle ? 'puzzles' : ''}>
      <header>
        <div className="identity">
          <a {...external} className="mark" href={project} aria-label={t.github}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z" />
            </svg>
            <span>Tavlei FX</span>
          </a>
          <Language language={language} choose={chooseLanguage} />
          {ready && !failed && (
            <DayButton day={round.day} today={today} select={select} busy={round.casting !== null} language={language} />
          )}
        </div>
        <nav>
          {ready && !failed && (
            <button
              type="button"
              className="mode"
              disabled={round.casting !== null}
              onClick={() => select(puzzle ? null : Math.max(0, unsolved))}
            >
              {puzzle ? t.sprint : t.puzzles}
            </button>
          )}
          <a {...external} href={project} className="source">
            <span aria-hidden="true">☆</span> GitHub
          </a>
          {showGuide && (
            <button type="button" aria-label={t.view} className="get short-guide" onClick={openGuide}>
              {t.short}
            </button>
          )}
          <a {...external} href={download} className="get">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2V16M6 10L12 16L18 10M3 16V21H21V16" />
            </svg>{' '}
            {t.code}
          </a>
        </nav>
      </header>
      {!failed && (
        <div className="world" aria-hidden="true">
          <Fallback onFailure={onFailure}>
            <Canvas
              orthographic
              flat
              dpr={[1, 1.7]}
              frameloop={still ? 'demand' : 'always'}
              gl={{ antialias: true, alpha: false, powerPreference: 'low-power' }}
              camera={{ position: [0, 3.76, 12], near: 0.1, far: 60 }}
            >
              <Stage round={round} still={still}>
                <Effects
                  key={String(puzzle)}
                  controller={controller}
                  onReady={onReady}
                  onFailure={onFailure}
                />
              </Stage>
            </Canvas>
          </Fallback>
        </div>
      )}
      {puzzle && !failed ? (
        <SealScore
          today={today}
          dailyBest={dailyBest}
          round={round}
          scores={scores}
          change={change}
          select={select}
          guide={openGuide}
          showHint={showHint}
          language={language}
        />
      ) : (
        <section className="score">
          <h1>{over ? t.end : 'Rune Break'}</h1>
          {!failed && (
            <>
              <div
                className="track"
                role="progressbar"
                aria-label={t.progress}
                aria-valuemin="0"
                aria-valuemax={targets}
                aria-valuenow={round.hits}
              >
                {Array.from({ length: targets }, (_, i) => (
                  <i key={i} className={i < round.hits ? 'hit' : ''} />
                ))}
              </div>
              {best !== null && (
                <small>
                  {t.best} {best.toFixed(2)} {t.sec}
                </small>
              )}
            </>
          )}
        </section>
      )}
      {failed ? (
        <section className="unavailable" role="alert">
          <h2>{t.need}</h2>
          <p>{t.reload}</p>
          <a {...external} href={project + '/tree/main/examples/fiber'}>
            {t.read}
          </a>
        </section>
      ) : (
        <section className="controls" aria-label={t.controls}>
          <p role="status" aria-live="polite">
            {!ready ? (
              t.loading
            ) : puzzle ? (
              <SealStatus round={round} scores={scores} hint={hint} language={language} />
            ) : over ? (
              message(t.time, { time: round.seconds.toFixed(2), n: round.misses })
            ) : (
              <>
                <SpellLine
                  template={round.last === 'blocked' ? t.blocked : round.hits === 0 ? t.start : t.cast}
                  spell={target}
                  name={t.spellNames[round.ward]}
                />
                <span className="sr"> {message(t.hits, { n: round.hits, total: targets })}</span>
              </>
            )}
          </p>
          {over ? (
            <div className="won">
              {round.day ? (
                <ShareResult round={round} language={language} focus={replay} />
              ) : (
                <button className="again" ref={replay} onClick={() => select(puzzle ? nextSeal : null)}>
                  {puzzle ? (nextSeal === 0 ? t.one : t.next) : t.again}
                </button>
              )}
              <button type="button" className="again learn" onClick={openGuide}>
                {t.use}
              </button>
            </div>
          ) : (
            <div className="spells">
              {spells.map((spell, i) => {
                const hits = puzzle ? matchingRows(round.rows, i).length : 1;
                return (
                  <button
                    key={spell.name}
                    ref={
                      i === (puzzle ? spells.findIndex((_, j) => matchingRows(round.rows, j).length) : 0)
                        ? first
                        : null
                    }
                    disabled={!hits}
                    type="button"
                    className={round.casting === i ? 'casting' : ''}
                    aria-label={message(t.castButton, { spell: t.spellNames[i] })}
                    aria-keyshortcuts={i + 1 + ' ' + spellKeys[i]}
                    aria-disabled={!ready || !hits || round.casting !== null}
                    style={{ '--tone': spell.color }}
                    onClick={() => shoot(i)}
                  >
                    <kbd aria-hidden="true">
                      {i + 1}<span className="key-alternative"> · {spellKeys[i]}</span>
                    </kbd>
                    <Icon spell={spell} />
                    <span>{t.spellNames[i]}</span>
                    {hits > 1 && (
                      <b className="multi" aria-hidden="true">
                        ×{hits}
                      </b>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
      <footer>
        {showGuide ? (
          <button type="button" onClick={openGuide}>
            {t.view}
          </button>
        ) : (
          <a {...external} href={project + '/tree/main/examples/fiber'}>
            {t.react}
          </a>
        )}
        <span>·</span>
        <a {...external} href="https://tavlei.github.io/tavlei-fx/">
          {t.effects}
        </a>
      </footer>
      <SpellGuide
        key={String(puzzle) + String(over)}
        dialog={guide}
        initial={over ? round.ward : 0}
        puzzle={puzzle}
        language={language}
      />
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
