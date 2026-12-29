import React, { useRef, useState, useSyncExternalStore } from 'react';
import { dailyResult, utcDay } from './daily.mjs';
import { labels } from './languages.mjs';

// Calendar changes affect the picker and the shortcut. An active round
// keeps its own date and history until the player chooses another board.
function subscribeToDay(notify) {
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (document.hidden) return;
    const midnight = new Date();
    midnight.setUTCHours(24, 0, 0, 0);
    timer = setTimeout(refresh, Math.max(1, midnight.getTime() - Date.now()));
  }
  function refresh() {
    notify();
    schedule();
  }
  schedule();
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', refresh);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', refresh);
    window.removeEventListener('pageshow', refresh);
  };
}

export function useToday() {
  return useSyncExternalStore(subscribeToDay, utcDay);
}

export function DayButton({ day, today, select, busy, language }) {
  const t = labels[language];
  if (day === today) return null;
  return (
    <button
      className="day-open"
      type="button"
      disabled={busy}
      title={t.dailyTitle}
      aria-label={t.today}
      onClick={() => select(utcDay())}
    >
      <svg
        width="22"
        height="22"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7.5 3v4m9-4v4M3 10h18" />
        <path d="M12 12.5l2.5 3-2.5 3-2.5-3z" fill="currentColor" />
      </svg>
      <span>{t.daily}</span>
    </button>
  );
}

export function DayName({ day, language }) {
  const text = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(day + 'T00:00:00Z'),
  );
  return (
    <>
      {labels[language].daily}{' '}
      <span>
        <time dateTime={day}>{text}</time>
      </span>
    </>
  );
}

export function ShareResult({ round, language, focus }) {
  const t = labels[language];
  const dialog = useRef(null);
  const field = useRef(null);
  const [note, setNote] = useState('');
  const text = dailyResult(round, language);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote(t.dailyCopied);
    } catch {
      setNote(t.manual);
      field.current.focus();
      field.current.select();
    }
  }
  return (
    <>
      <button
        type="button"
        className="again"
        ref={focus}
        onClick={() => {
          setNote('');
          dialog.current.showModal();
        }}
      >
        {t.dailyShare}
      </button>
      <dialog ref={dialog} className="guide day-result" aria-labelledby="day-result-title">
        <div className="line">
          <h2 id="day-result-title">{t.dailyShare}</h2>
          <button
            type="button"
            className="close"
            aria-label={t.closeResult}
            onClick={() => dialog.current.close()}
          >
            ×
          </button>
        </div>
        <textarea aria-label={t.selection} ref={field} readOnly value={text} rows={5} />
        <button type="button" className="again" onClick={copy}>
          {t.dailyCopy}
        </button>
        <span role="status">{note}</span>
        <p>{t.newPuzzle}</p>
      </dialog>
    </>
  );
}
