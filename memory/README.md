# Общая память tavlei-fx

Одна память на всю команду и на все агентские сессии, как в Claude Code, так и в Codex. Всё, что одна
сессия узнала или решила, попадает в следующую сессию любого из нас, и переносить это руками не нужно.

## Как это работает

```
сессия Claude/Codex ──хуки──▶ итог сессии (Haiku / codex, по вашей подписке) ─┐
«запомни …» (skill) ──────────▶ mem capture ────────────────────────────────┤
                                                                             ▼
                              очередь в .git/game-memory/outbox ──push──▶ ветка memory-inbox: memory/inbox/*.md
                                                                             │   (mem search видит сразу)
                        GitHub Action, раз в сутки (Haiku)  ◀────────────────┘
                              ▼
          один коммит в main: memory/knowledge/ + memory/pages/ + индекс в AGENTS.md
                              ▼
                        читается в начале каждой сессии; memory-inbox очищается
```

- **Загрузка.** `AGENTS.md` с индексом знаний Codex читает сам, а Claude читает его через `CLAUDE.md`.
- **Захват.**
  - Хуки `.claude/settings.json` и `.codex/hooks.json` при сжатии контекста и в конце сессии пишут её итог.
  - Страховка на случай, если хуки не сработали: при старте сессии `mem sync --sweep` досканирует пропущенные транскрипты.
  - Скилл `project-memory` срабатывает на «запомни», «запиши решение», «что мы решили про …».
- **Публикация.** Записи сразу пушатся в служебную ветку `memory-inbox`, в main они напрямую не попадают. Ваша ветка
  и рабочая копия при этом не трогаются, поэтому конфликтов не бывает. `mem search` находит такие записи сразу.
- **main остаётся чистым.** PR сквошатся, по одному коммиту на PR. От памяти в main идёт максимум один коммит в сутки.
- **Компиляция.** Раз в сутки CI забирает записи из `memory-inbox` и раскладывает их по `knowledge/`: решения, дизайн, тюнинг, грабли, плейтесты.
  Затем переписывает страницы-ответы в `pages/` и индекс в `AGENTS.md`. Редактирует только CI, поэтому
  параллельных правок нет.
- **Поиск.** `memory/bin/mem search "запрос"` работает по `memory/` и `docs/` (SQLite FTS5). Подойдёт и обычный grep.

## Настройка (один раз на человека)

1. Установить [uv](https://docs.astral.sh/uv/getting-started/installation/) и залогиниться в `claude` и/или `codex`.
2. `memory/bin/mem doctor` проверит всё остальное и подскажет, что поправить.
3. Для Codex: открыть репозиторий, сделать проект trusted и один раз одобрить его хуки через `/hooks`.

## Команды

| | |
|---|---|
| `mem search "…" [--kind knowledge\|pages\|syncs\|research\|docs\|inbox\|daily]` | поиск |
| `mem capture note --kind decision\|design\|tuning\|gotcha\|playtest\|fact\|note "…"` | записать факт |
| `mem capture sync <draft.md> --name YYYY-MM-DD-кто-тема.md` | записать созвон |
| `mem capture research <draft.md> --name <slug>.md` | записать референс |
| `mem sync [--sweep]` | допушить очередь и подобрать пропущенные сессии |
| `mem status`, `mem doctor` | состояние и диагностика |
| `mem compile --local`, `mem consolidate --local` | вручную (обычно это делает CI) |

`#private` в своём сообщении агенту отключает автозахват этой сессии.

## CI и деньги

Workflow `.github/workflows/memory.yml` запускается ежедневно в 04:00 UTC и вручную через «Run workflow».
По воскресеньям он ещё и консолидирует память. Нужны secrets:
- `MEMORY_API_KEY`: ключ Anthropic или OpenRouter;
- `MEMORY_API_BASE_URL`: для OpenRouter `https://openrouter.ai/api`, для Anthropic пусто;
- опционально variables `MEMORY_SONNET_MODEL` / `MEMORY_HAIKU_MODEL`, чтобы сменить модели.

Компиляция идёт только если inbox не пуст, на `anthropic/claude-haiku-5.5` через OpenRouter: около $0.5 за большой
прогон (на Sonnet 5 тот же прогон стоил ~$8, 2026-10-12). Вернуть Sonnet: variable `MEMORY_SONNET_MODEL`.
Итоги сессий считаются локально на Haiku или codex, по вашей подписке. Лимит трат выставляйте на ключе.
