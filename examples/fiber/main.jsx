import React, { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx/game';
import definitions from './effects.json';
import { Stage, wand, center } from './Stage.jsx';
import { spells, blocked, finish, targets, aim, land, startRound } from './spells.mjs';
import './game.css';

const project = 'https://github.com/tavlei/tavlei-fx';
const download = project + '/releases/download/v0.1.0-preview.1/Tavlei-FX-React.zip';
const registry = createRegistry(definitions);
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

// A single game instance owns the FX timeline. No setInterval or parallel renderer.
// StrictMode can mount, dispose and re-mount this component during development.
function Effects({ controller, onReady, onFailure }) {
  const { scene, camera, gl, invalidate } = useThree();
  const runtime = useRef(null);
  const remaining = useRef(0);
  useEffect(() => {
    let live = true;
    const fx = createFxWithRegistry({ scene, camera, renderer: gl, registry });
    runtime.current = fx;
    const play = (ref, options) => {
      const handle = fx.play(ref, options);
      remaining.current++;
      handle.onDone(() => {
        remaining.current--;
      });
      invalidate();
      return handle;
    };
    controller.current = (index, hit) => {
      const spell = spells[index];
      play(spell.shot, { from: wand, to: center }).onHit(({ position }) => {
        if (!live) return;
        const result = hit();
        play(result.last === 'hit' ? spell.impact : blocked, { at: position });
        if (result.seconds !== null) play(finish, { at: [0, 1.46, 0.45] });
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
  }, [gl, scene, camera, controller, invalidate, onFailure, onReady]);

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
function App() {
  const [round, setRound] = useState(() => startRound());
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(() => !webGLAvailable());
  const [still, setStill] = useState(preference.matches);
  const [best, setBest] = useState(readBest);
  const controller = useRef(null);
  const state = useRef(round);
  const replay = useRef(null);
  const first = useRef(null);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);
  const over = round.seconds !== null;

  const change = useCallback((next) => {
    state.current = next;
    setRound(next);
  }, []);
  const shoot = useCallback(
    (index) => {
      if (!controller.current) return;
      const casting = aim(state.current, index, performance.now());
      if (casting === state.current) return;
      change(casting);
      controller.current(index, () => {
        const result = land(state.current, performance.now());
        if (result.seconds !== null) {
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
      if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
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
  const again = () => {
    change(startRound());
    requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  };
  const target = spells[round.ward];

  return (
    <main>
      <header>
        <a className="mark" href={project} aria-label="Tavlei FX on GitHub">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z" />
          </svg>
          Tavlei FX
        </a>
        <nav>
          <a href={project} className="source">
            <span aria-hidden="true">☆</span> GitHub
          </a>
          <a href={download} className="get">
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
                <Effects controller={controller} onReady={onReady} onFailure={onFailure} />
              </Stage>
            </Canvas>
          </Fallback>
        </div>
      )}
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
      {failed ? (
        <section className="unavailable" role="alert">
          <h2>The game needs WebGL 2</h2>
          <p>Enable graphics acceleration and reload. If a texture failed to load, check your connection.</p>
          <a href={project + '/tree/main/examples/fiber'}>Read the React Three Fiber example</a>
        </section>
      ) : (
        <section className="controls" aria-label="Spell controls">
          <p role="status" aria-live="polite">
            {over ? (
              'Nine runes in ' + round.seconds.toFixed(2) + ' s · ' + round.misses + ' blocked'
            ) : !ready ? (
              'Lighting the forge…'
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
            <button className="again" ref={replay} onClick={again}>
              Play again
            </button>
          ) : (
            <div className="spells">
              {spells.map((spell, i) => (
                <button
                  key={spell.name}
                  ref={i === 0 ? first : null}
                  type="button"
                  className={round.casting === i ? 'casting' : ''}
                  aria-label={'Cast ' + spell.name}
                  aria-keyshortcuts={String(i + 1)}
                  aria-disabled={!ready || round.casting !== null}
                  style={{ '--tone': spell.color }}
                  onClick={() => shoot(i)}
                >
                  <kbd>{i + 1}</kbd>
                  <Icon spell={spell} />
                  <span>{spell.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
      <footer>
        <a href={project + '/tree/main/examples/fiber'}>React Three Fiber example</a>
        <span>·</span>
        <a href="https://tavlei.github.io/tavlei-fx/">All effects</a>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
