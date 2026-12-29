import React, { useRef } from 'react';
import { seals, cleared, readRow, shortestPlan, undoCast } from './puzzles.mjs';
import { spells } from './spells.mjs';
import { dailyLink, utcDay } from './daily.mjs';
import { DayName } from './Daily.jsx';
import { labels, message } from './languages.mjs';

export function SpellLine({ template, spell, name }) {
  const [before, after] = template.split('{spell}');
  return (
    <>
      {before}
      <strong style={{ color: spell.color }}>{name}</strong>
      {after}
    </>
  );
}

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

export function SealScore({ round, today, dailyBest, scores, change, select, guide, showHint, language }) {
  const t = labels[language];
  const picker = useRef(null);
  const over = cleared(round);
  const busy = round.casting !== null;
  const { level, history, par, day } = round;
  const best = day ? dailyBest : scores[level];
  const gold = scores.filter((n, i) => n === minimums[i]).length;
  return (
    <section className="score lock">
      <h1>
        <button aria-label={t.choose} disabled={busy} onClick={() => picker.current.showModal()}>
          {day ? (
            <DayName day={day} language={language} />
          ) : (
            <>
              {message(t.seal, { n: level + 1 })} <span>{message(t.of, { n: seals.length })}</span>
            </>
          )}
          <svg width="15" height="9" viewBox="0 0 15 9" aria-hidden="true">
            <path d="M1 1L7.5 7.5L14 1" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </h1>
      <div className="stats">
        <span>
          {t.casts} <b>{history.length}</b>
        </span>
        <span>
          {t.perfect} <b>{par}</b>
        </span>
        {best !== null && (
          <span>
            {t.best} <b>{best}</b>
          </span>
        )}
      </div>
      <div className="tools">
        <button disabled={!history.length || busy} onClick={() => change(undoCast(round))}>
          {t.undo}
        </button>
        {over ? (
          <button onClick={guide}>{t.short}</button>
        ) : (
          <button disabled={busy} onClick={() => showHint(shortestPlan(round.rows)[0])}>
            {t.hint}
          </button>
        )}
        <button disabled={busy || !history.length} onClick={() => select(day ?? level)}>
          {t.restart}
        </button>
      </div>
      <dialog className="guide map" ref={picker} aria-labelledby="map-title">
        <div className="line">
          <h2 id="map-title">{t.map}</h2>
          <button className="close" aria-label={t.closeMap} onClick={() => picker.current.close()}>
            ×
          </button>
        </div>
        <p>{t.rules}</p>
        <button
          type="button"
          className="daily-pick"
          onClick={() => {
            picker.current.close();
            const current = utcDay();
            if (day !== current) select(current);
          }}
        >
          {t.today} · {today}
        </button>
        <p className="daily-rule">{t.newPuzzle}</p>
        <div className="levels">
          {scores.map((best, i) => (
            <button
              key={i}
              aria-current={i === level ? 'step' : undefined}
              aria-label={
                message(t.seal, { n: i + 1 }) +
                ', ' +
                (best === null ? t.unplayed : best === minimums[i] ? t.perfect : t.best + ' ' + best) +
                ' · ' +
                message(t.target, { n: minimums[i] })
              }
              data-gold={best === minimums[i]}
              onClick={() => {
                picker.current.close();
                if (i !== level) select(i);
              }}
            >
              {i + 1}
              <small>
                {best === minimums[i] ? t.perfect : best === null ? '—' : best + ' / ' + minimums[i]}
              </small>
            </button>
          ))}
        </div>
        <p>{message(t.won, { done: scores.filter(Boolean).length, gold })}</p>
        <div className="line">
          <a
            href={day ? dailyLink(day, language) : '?seal=' + (level + 1) + '&lang=' + language}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.share} ↗
          </a>
          <button
            onClick={() => {
              picker.current.close();
              guide();
            }}
          >
            {t.short}
          </button>
        </div>
      </dialog>
    </section>
  );
}

export function SealStatus({ round, hint, scores, language }) {
  const t = labels[language];
  const { level, history, par, rows } = round;
  const done = cleared(round);
  const spent = history.length;
  if (done)
    return (
      <>
        {spent === par ? <strong>{t.perfectWin}</strong> : t.win}{' '}
        {round.day
          ? message(t.dailyFinish, { n: spent, par })
          : message(t.finish, { n: spent, count: scores.filter(Boolean).length, total: seals.length })}
      </>
    );
  const last = history.at(-1);
  const hits = last?.filter((r, i) => r !== rows[i]).length;
  return (
    <>
      {hint !== null ? (
        <SpellLine template={t.try} spell={spells[hint]} name={t.spellNames[hint]} />
      ) : level === 0 && !spent ? (
        <SpellLine template={t.first} spell={spells[0]} name={t.spellNames[0]} />
      ) : hits > 1 ? (
        <>
          <strong>{hits === 3 ? t.triple : t.double}</strong> {t.match}
        </>
      ) : (
        t.rule
      )}
      <span className="sr">
        {' ' + message(t.moves, { n: spent }) + ' '}
        {rows
          .map(
            (row, i) =>
              message(t.row, { n: i + 1 }) +
              '. ' +
              (row
                ? readRow(row)
                    .map((s) => t.spellNames[spells.indexOf(s)])
                    .join(', ')
                : t.cleared) +
              '. ',
          )
          .join('')}
      </span>
    </>
  );
}
