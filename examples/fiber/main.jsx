import React, { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx/game';
import definitions from './effects.json';
import { Stage, castFrom, center, rowTarget, stacked, puzzleScale } from './Stage.jsx';
import { spells, blocked, finish, targets, aim, land, startRound, spellExample } from './spells.mjs';
import { seals, startSeal, matchingRows, aimSeal, landSeal, cleared, volley } from './puzzles.mjs';
import { readScores, recordSeal, SealScore, SealStatus } from './Seals.jsx';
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
        ? matchingRows(round.rows, index).map((i) => world(rowTarget(i, round.level, vertical)))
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

function SpellGuide({ dialog, initial, puzzle }) {
  const [index, setIndex] = useState(initial);
  const [many, setMany] = useState(puzzle);
  const [engine, setEngine] = useState('three');
  const [notice, setNotice] = useState('');
  const [manual, setManual] = useState('');
  const fallback = useRef(null);
  const nonce = useRef(0);
  const example = spellExample(index, engine, many);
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
      setNotice('Select and copy the text below.');
    }
  };
  const chosen = spells[index];
  return (
    <dialog ref={dialog} aria-labelledby="example-heading" onClose={clear} className="guide">
      <div className="line">
        <h2 id="example-heading">Use a spell in your game</h2>
        <button
          type="button"
          aria-label="Close spell guide"
          className="close"
          onClick={() => dialog.current.close()}
        >
          ×
        </button>
      </div>
      <p>
        {many
          ? 'Send a shot to each target. Play the impacts as they arrive, then finish the volley once.'
          : 'Let the projectile report where it arrived. Start the impact there, even when the target moved during flight.'}
      </p>
      <div role="group" aria-label="Spell" className="choices">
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
            {s.name}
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
      <div role="group" aria-label="Engine" className="engines">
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
        Hit multiple targets
      </label>
      <pre>
        <code>{example.source}</code>
      </pre>
      <p>{example.setup} The visual hit callback does not apply damage.</p>
      <div className="copy-row">
        <button onClick={() => copy(example.source, 'Code copied')}>Copy code</button>
        <button onClick={() => copy(example.instructions, 'Task copied')}>Copy task for agent</button>
      </div>
      <div aria-live="polite" className="notice">
        {notice}
      </div>
      {manual && <textarea ref={fallback} readOnly value={manual} aria-label="Selected text" rows={5} />}
      <div className="line">
        <a {...external} href={project + (engine === 'three' ? '#threejs' : '#unity')}>
          Install the runtime
        </a>
        <a {...external} href={download}>
          React starter ZIP
        </a>
        <a {...external} href={project}>
          Tavlei FX on GitHub ↗
        </a>
      </div>
    </dialog>
  );
}

function initialRound() {
  const level = Number(new URLSearchParams(window.location.search).get('seal')) - 1;
  return Number.isInteger(level) && seals[level] ? startSeal(level) : startRound();
}

function App() {
  const [round, setRound] = useState(initialRound);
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
        if (result.rows && cleared(result)) {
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
        e.defaultPrevented ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat
      )
        return;
      if (['1', '2', '3'].includes(e.key)) shoot(Number(e.key) - 1);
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
    const next = level === null ? startRound() : startSeal(level);
    change(next);
    // Some third-party frames disallow changing history. The game still works there.
    try {
      const url = new URL(window.location.href);
      if (level === null) url.searchParams.delete('seal');
      else url.searchParams.set('seal', String(level + 1));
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
        <a {...external} className="mark" href={project} aria-label="Tavlei FX on GitHub">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z" />
          </svg>
          Tavlei FX
        </a>
        <nav>
          {ready && !failed && (
            <button
              type="button"
              className="mode"
              disabled={round.casting !== null}
              onClick={() => select(puzzle ? null : Math.max(0, unsolved))}
            >
              {puzzle ? 'Sprint' : '12 puzzles'}
            </button>
          )}
          <a {...external} href={project} className="source">
            <span aria-hidden="true">☆</span> GitHub
          </a>
          {showGuide && (
            <button
              type="button"
              aria-label="View spell code"
              className="get short-guide"
              onClick={openGuide}
            >
              Spell code
            </button>
          )}
          <a {...external} href={download} className="get">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2V16M6 10L12 16L18 10M3 16V21H21V16" />
            </svg>{' '}
            Get the code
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
          round={round}
          scores={scores}
          change={change}
          select={select}
          guide={openGuide}
          showHint={showHint}
        />
      ) : (
        <section className="score">
          <h1>{over ? 'Seal broken' : 'Rune Break'}</h1>
          {!failed && (
            <>
              <div
                className="track"
                role="progressbar"
                aria-label="Runes broken"
                aria-valuemin="0"
                aria-valuemax={targets}
                aria-valuenow={round.hits}
              >
                {Array.from({ length: targets }, (_, i) => (
                  <i key={i} className={i < round.hits ? 'hit' : ''} />
                ))}
              </div>
              {best !== null && <small>Best {best.toFixed(2)} s</small>}
            </>
          )}
        </section>
      )}
      {failed ? (
        <section className="unavailable" role="alert">
          <h2>The game needs WebGL 2</h2>
          <p>Enable graphics acceleration and reload. If a texture failed to load, check your connection.</p>
          <a {...external} href={project + '/tree/main/examples/fiber'}>
            Read the React Three Fiber example
          </a>
        </section>
      ) : (
        <section className="controls" aria-label="Spell controls">
          <p role="status" aria-live="polite">
            {!ready ? (
              'Lighting the forge…'
            ) : puzzle ? (
              <SealStatus round={round} scores={scores} hint={hint} />
            ) : over ? (
              'Nine runes in ' + round.seconds.toFixed(2) + ' s · ' + round.misses + ' blocked'
            ) : (
              <>
                {round.last === 'blocked'
                  ? 'Blocked. Try '
                  : round.hits === 0
                    ? 'Match the rune. Cast '
                    : 'Cast '}
                <strong style={{ color: target.color }}>{target.name}</strong>
                <span className="sr">
                  . {round.hits} of {targets} runes broken.
                </span>
              </>
            )}
          </p>
          {over ? (
            <div className="won">
              <button className="again" ref={replay} onClick={() => select(puzzle ? nextSeal : null)}>
                {puzzle ? (nextSeal === 0 ? 'First seal' : 'Next seal') : 'Play again'}
              </button>
              <button type="button" className="again learn" onClick={openGuide}>
                Use these spells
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
                    aria-label={'Cast ' + spell.name}
                    aria-keyshortcuts={String(i + 1)}
                    aria-disabled={!ready || !hits || round.casting !== null}
                    style={{ '--tone': spell.color }}
                    onClick={() => shoot(i)}
                  >
                    <kbd>{i + 1}</kbd>
                    <Icon spell={spell} />
                    <span>{spell.name}</span>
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
            View spell code
          </button>
        ) : (
          <a {...external} href={project + '/tree/main/examples/fiber'}>
            React Three Fiber example
          </a>
        )}
        <span>·</span>
        <a {...external} href="https://tavlei.github.io/tavlei-fx/">
          All effects
        </a>
      </footer>
      <SpellGuide
        key={String(puzzle) + String(over)}
        dialog={guide}
        initial={over ? round.ward : 0}
        puzzle={puzzle}
      />
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
