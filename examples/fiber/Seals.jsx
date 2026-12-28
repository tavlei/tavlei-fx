import React, { useRef } from 'react';
import { seals, cleared, readRow, shortestPlan, undoCast } from './puzzles.mjs';
import { spells } from './spells.mjs';

const storageKey = 'tavlei.runes.seals.v1';
const minimums = seals.map((rows) => shortestPlan(rows).length);

export function readScores() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {}
  return minimums.map((par, i) => {
    const score = saved?.[i];
    return Number.isInteger(score) && score >= par && score <= seals[i].join('').length ? score : null;
  });
}

export function recordSeal(scores, round) {
  const fresh = readScores();
  const next = scores.map((score, i) => {
    const personal = Math.min(
      score ?? Infinity,
      fresh[i] ?? Infinity,
      i === round.level ? round.history.length : Infinity,
    );
    return Number.isFinite(personal) ? personal : null;
  });
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {}
  return next;
}

export function SealScore({ round, scores, change, select, guide, showHint }) {
  const picker = useRef(null);
  const over = cleared(round);
  const busy = round.casting !== null;
  const { level, history, par } = round;
  const gold = scores.filter((n, i) => n === minimums[i]).length;
  return (
    <section className="score lock">
      <h1>
        <button aria-label="Choose a seal" disabled={busy} onClick={() => picker.current.showModal()}>
          Seal {level + 1} <span>of {seals.length}</span>
          <svg width="15" height="9" viewBox="0 0 15 9" aria-hidden="true">
            <path d="M1 1L7.5 7.5L14 1" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </h1>
      <div className="stats">
        <span>
          Casts <b>{history.length}</b>
        </span>
        <span>
          Perfect <b>{par}</b>
        </span>
        {scores[level] !== null && (
          <span>
            Best <b>{scores[level]}</b>
          </span>
        )}
      </div>
      <div className="tools">
        <button disabled={!history.length || busy} onClick={() => change(undoCast(round))}>
          Undo
        </button>
        {over ? (
          <button onClick={guide}>Spell code</button>
        ) : (
          <button disabled={busy} onClick={() => showHint(shortestPlan(round.rows)[0])}>
            Hint
          </button>
        )}
        <button disabled={busy || !history.length} onClick={() => select(level)}>
          Restart
        </button>
      </div>
      <dialog className="guide map" ref={picker} aria-labelledby="map-title">
        <div className="line">
          <h2 id="map-title">Twelve seals</h2>
          <button className="close" aria-label="Close seal map" onClick={() => picker.current.close()}>
            ×
          </button>
        </div>
        <p>
          Clear every row from left to right. One cast breaks the first rune of every row that starts with
          that spell. Line them up to save casts.
        </p>
        <div className="levels">
          {scores.map((best, i) => (
            <button
              key={i}
              aria-current={i === level ? 'step' : undefined}
              aria-label={
                'Seal ' +
                (i + 1) +
                ', ' +
                (best === null ? 'unplayed' : best === minimums[i] ? 'perfect' : 'best ' + best) +
                ' · target ' +
                minimums[i]
              }
              data-gold={best === minimums[i]}
              onClick={() => {
                picker.current.close();
                if (i !== level) select(i);
              }}
            >
              {i + 1}
              <small>
                {best === minimums[i] ? 'Perfect' : best === null ? '—' : best + ' / ' + minimums[i]}
              </small>
            </button>
          ))}
        </div>
        <p>
          {scores.filter(Boolean).length} cleared · {gold} perfect
        </p>
        <div className="line">
          <a href={'?seal=' + (level + 1)} target="_blank" rel="noopener noreferrer">
            Link to this puzzle ↗
          </a>
          <button
            onClick={() => {
              picker.current.close();
              guide();
            }}
          >
            Spell code
          </button>
        </div>
      </dialog>
    </section>
  );
}

export function SealStatus({ round, hint, scores }) {
  const { level, history, par, rows } = round;
  const done = cleared(round);
  const spent = history.length;
  if (done)
    return (
      <>
        {spent === par ? <strong>Perfect!</strong> : 'Cleared!'} {spent} casts
        {' · '}
        {scores.filter(Boolean).length} of {seals.length} seals
      </>
    );
  const last = history.at(-1);
  const hits = last?.filter((r, i) => r !== rows[i]).length;
  return (
    <>
      {hint !== null ? (
        <>
          Try <strong style={{ color: spells[hint].color }}>{spells[hint].name}</strong> next.
        </>
      ) : level === 0 && !spent ? (
        <>
          Cast <strong style={{ color: spells[0].color }}>Ember</strong> to hit both front runes.
        </>
      ) : hits > 1 ? (
        <>
          <strong>{hits === 3 ? 'Triple' : 'Double'} hit!</strong> Match the front runes.
        </>
      ) : (
        'Hit matching runes on the left of each row.'
      )}
      <span className="sr">
        {' ' + spent + ' casts. '}
        {rows
          .map(
            (row, i) =>
              'Row ' +
              (i + 1) +
              '. ' +
              (row
                ? readRow(row)
                    .map((s) => s.name)
                    .join(', ')
                : 'cleared') +
              '. ',
          )
          .join('')}
      </span>
    </>
  );
}
