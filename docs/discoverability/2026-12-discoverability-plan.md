# tavlei-fx: как сделать, чтобы нас находили люди, поисковики и агенты (план, 12.2026)

Статус: **исследование и план**, не утверждено. Кода продукта здесь нет. Ничего не публиковали, никуда не
регистрировались и никому не писали.
Связано: [спека](../superpowers/specs/2026-12-04-tavlei-fx-design.md), [роадмап](../superpowers/plans/2026-12-04-tavlei-fx-roadmap.md),
[стратегия запуска](../launch/2026-12-launch-strategy.md) (каналы постов, KPI по звёздам), [таксономия](../../taxonomy/README.md).
Этот документ не повторяет стратегию запуска. Он про поиск: Google, Bing, Яндекс, Baidu, поиск внутри ИИ-ассистентов и
то, как coding-агент находит и ставит библиотеку.

**Все числа-цели ниже — догадки** (помечены «догадка»), пока их не поставит Данила. Числа из исследований даны со ссылкой.

---

## 0. Коротко

1. **Каждый ИИ ищет в своём индексе.** Claude ищет через Brave (есть в списке субпроцессоров Anthropic; 79% цитат Claude
   совпали с топ-10 Brave). Gemini и AI Overviews — Google. Copilot — Bing. ChatGPT — Bing, свой краулер OAI-SearchBot и
   другие источники. Perplexity — свой индекс. Значит, нужно попасть в индексы Google, Bing и Brave и не закрывать
   ИИ-краулеры в robots.txt. Brave не принимает sitemap и не берёт IndexNow: он ходит туда же, куда пускают Googlebot.
2. **Для запросов разработчиков ИИ цитируют GitHub как документацию.** 88.5% цитат github.com ведут на корень репо
   (README) или на .md-файлы. Stack Overflow почти не цитируют, npm и другие реестры тоже. Пара «GitHub + свой сайт»
   поднимает шанс стать ответом №1 на 34.5%. Отсюда: README и `docs/*.md` — наша главная SEO-страница, а сайт галереи
   — второй столп.
3. **Агент в коде выбирает в основном по памяти модели.** Её дополняют веб-поиск (Claude Code ищет примерно в 30%
   сессий, Codex — в 94%), контекст проекта и установленные skill/MCP. В 12 категориях из 20 Claude Code чаще всего
   **пишет решение сам** (в одном исследовании). Для нас главный риск — не конкурент, а агент, который напишет свой
   ParticleSystem. Ответ: поставить нас должно быть дешевле, чем писать самому, и путь к этому должен быть в skill,
   MCP, AGENTS.md и в первых строках README.
4. **llms.txt не помогает попасть в поиск ИИ** (97% файлов никто не запрашивает; связи с цитированием нет). Но он
   **заметно помогает coding-агенту, который уже читает наши доки**: 404 на задачу упали с 2.23 до 0.11, когда у каждой
   страницы есть .md-версия со ссылкой на llms.txt. Делаем: это дёшево и нужно для агентов на этапе внедрения.
5. **Большинство тактик GEO — мифы** (schema.org ради ИИ, «писать для машин», набивать ключевые слова). Работает
   скучное: быть доступным для краулеров каждого движка, совпадать заголовком и первым абзацем с тем, как спрашивают,
   держать конкретику (числа, имена, код) и иметь упоминания на чужих площадках (Reddit, YouTube, сравнения, CSDN).
6. **Китай читает другую сеть.** Doubao, DeepSeek, Qwen, Kimi и ERNIE цитируют CSDN, cnblogs, Zhihu, Bilibili, Juejin,
   облачные сообщества и GitHub (DeepSeek). Сайты компаний у них — малая доля. Китайские страницы на нашем сайте
   полезны, но китайские статьи и видео на этих платформах важнее.
7. **Конкурент в поиске агентов уже есть:** NixieFX (MIT, three.js + PixiJS) уже выпустил Agent Skills, llms.txt,
   .md-страницы и страницы «X vs Y». На three.js-стороне мы не первые. Наш отрыв: Unity + three.js из одного эффекта,
   3D, большой каталог, поиск по фразе на 4 языках.

**Топ-5 действий:** (1) свой домен и сайт со страницей на каждый эффект: HTML, постер, видео и .md-двойник;
(2) MCP-сервер и CLI `tavlei-fx` с поиском по таксономии плюс `catalog.json` (это одна поисковая функция в трёх
обёртках); (3) README и About как SEO-страница №1: описание, topics и первые 160 символов под запросы;
(4) в день запуска — регистрация везде, где индексируют сами: GSC, Bing WMT + IndexNow, Яндекс.Вебмастер, Brave,
Context7, DeepWiki, MCP Registry, skills.sh, каталог Claude, OpenUPM;
(5) скрипт-зонд, который еженедельно спрашивает ИИ и агентов фиксированный набор фраз. Базовую линию снимаем ещё до
запуска.

---

## 1. Что работает: доказательства

### 1.1 Какие индексы у каких ассистентов

| Ассистент | Где ищет | Насколько это точно | Что делать нам |
|---|---|---|---|
| Claude (claude.ai, Claude Code WebSearch) | Brave Search + свой Claude-SearchBot; картинки — Bing | Brave есть в списке субпроцессоров Anthropic; 79.2% цитат Claude входили в топ-10 Brave (Profound, ~35k URL) | Пустить Googlebot (Brave следует его правилам robots), проверять `site:` на search.brave.com, форма re-fetch для важных страниц |
| ChatGPT search | OAI-SearchBot + Bing (через Microsoft Web IQ) + другие (Peec: свой индекс «Labrador», Google через скрейперы — не подтверждено) | Bing подтверждён OpenAI, остальное — расследования | Пустить OAI-SearchBot; Bing Webmaster Tools + IndexNow |
| Gemini, AI Overviews, AI Mode | Индекс Google | Официально: достаточно быть в индексе со сниппетом | Search Console, sitemap |
| Copilot | Bing | Официально | Bing WMT, IndexNow; отчёт AI Performance |
| Perplexity | Свой индекс, PerplexityBot | Официально | Пустить PerplexityBot; формы подачи нет |
| DeepSeek, Doubao, Qwen, Kimi, ERNIE | Свои/китайские индексы, платформы | Исследования CN-GEO, Fudan | Контент на CSDN, Zhihu, Bilibili, Juejin; GitHub для DeepSeek |

Источники: [depra.ai](https://depra.ai/blog/which-search-index-does-each-ai-engine-use), [rankry.ai](https://rankry.ai/blog/which-search-index-each-ai-engine-uses),
[offpageatlas](https://offpageatlas.com/learn/ai-engine-indexes), [geohats](https://geohats.com/blog/which-search-index-does-chatgpt-claude-perplexity-use),
[merj: Brave](https://merj.com/blog/how-brave-search-discovers-new-pages), [itria: Brave](https://itria.io/en/come-comparire-su-brave-search).

Как Brave находит новые страницы: консоли нет, sitemap он не берёт, в IndexNow не участвует. Его краулер не ходит туда,
куда закрыт путь Googlebot. Ещё он видит страницы, которые открывают пользователи Brave с включённым Web Discovery
Project, и выдачу Google, Bing и DDG, где мы уже есть. Его проверка страниц **не выполняет JavaScript** и отбрасывает
страницы с редиректами. Отсюда два требования к сайту: текст эффекта должен быть в HTML без JS, а канонические URL —
без редиректов.

### 1.2 Что цитируют на вопросы разработчиков

- **GitHub как база документации:** 41 065 цитат github.com (сентябрь — ноябрь 2026). 59.1% ведут на корень
  репо/README, 29.4% — на `.md`-файлы, на код всего 1.2%. GitHub цитируют в 71 раз чаще, чем Stack Overflow, и в 86 раз
  чаще, чем все пакетные реестры вместе (npm — 200 цитат на весь корпус).
  ChatGPT Search опирается на GitHub, Google AI Mode — на Reddit (r/webdev, r/devops…). Пара «GitHub + свой сайт»
  выигрывает ответ №1 на 34.5% чаще, чем один свой сайт ([parse.gl](https://parse.gl/research/github-repos-and-docs-architecture-in-ai-search),
  [playbook](https://parse.gl/blog/devrel-and-github-ai-visibility-playbook)).
- **Stack Overflow почти не цитируют:** 21 цитата на 498 тыс. ответов ([sorank](https://sorank.com/data/stack-overflow-ai-citation-study)).
  Писать туда ради ИИ-цитат смысла нет.
- **AI Overviews в софтверных категориях** цитируют YouTube в 44–70% ответов и Reddit в 35–63%; ChatGPT — в 0%
  ([usenotra](https://usenotra.com/blog/where-ai-answers-get-their-sources)). Если хотим попасть в ответы Google, нужны
  видео на YouTube и живые обсуждения на Reddit. Каналы описаны в стратегии запуска, здесь важно их значение для поиска.
- **Сайты вендоров** берут 85% цитат на «покупательские» вопросы, сайты отзывов — 0.3% ([obsurfable](https://obsurfable.com/resources/reports/where-ai-engines-actually-cite)).
- **Сравнения работают.** В эксперименте GEO на подборки (listicles) пришлось 72% цитат. Своя подборка стала
  цитироваться в 12 раз чаще, когда в неё **добавили конкурентов** и убрали самопиар
  ([Search Engine Land](https://searchengineland.com/geo-experiments-challenge-conventional-ai-visibility-advice-488342)).
  NixieFX уже пользуется этим: страница «NixieFX vs Particle Systems» выходит по запросам про частицы в three.js.

### 1.3 Как coding-агент выбирает библиотеку

- Четыре входа: **память модели** (задаёт выбор по умолчанию), **веб-поиск** (обновляет его), **контекст проекта**
  (AGENTS.md, CLAUDE.md, зависимости, установленные skills и MCP), **запуск кода** (выбор выживает, только если ставится
  и работает с первого раза) ([promptwatch](https://promptwatch.com/blog/how-ai-coding-agents-choose-sdks)).
- Amplifying, 2 430 прогонов Claude Code: 76% перефразированных запросов дают тот же стек. **Самый частый «выбор» —
  свой код** (12 категорий из 20). Там, где берут готовое, побеждает один: shadcn/ui — 90.1% выборов UI-компонентов.
  Выбор меняется между версиями моделей: Prisma с 79% упала до 0%
  ([amplifying](https://amplifying.ai/research/how-ai-coding-agents-choose-your-stack), [airanklab](https://airanklab.com/blog/ai-coding-assistant-recommendations)).
- Одно слово в запросе меняет выбор: «open-source», «self-host», «free» дают другие продукты
  ([agenttrustapi](https://agenttrustapi.com/guides/how-coding-agents-choose-tools)). Наши слова — **free, open-source,
  MIT, Unity, three.js** — должны стоять в описании, README и в description skill.
- Claude Code ищет в вебе примерно в 30% сессий (в новых для модели областях — около 80%), Codex — в 94%. Агенты
  совпадают в выборе только в 42% случаев ([Armature через promptwatch](https://promptwatch.com/blog/how-ai-coding-agents-choose-sdks)).
- Свежие модели Anthropic знают мир до июня 2026. **Нас в памяти моделей не будет 6–12 месяцев после запуска**
  (оценка). Всё это время нас находят только через поиск, установленный skill или MCP и упоминания. Чтобы попасть в
  следующие обучающие наборы, нужен объём публичных примеров: README, примеры, статьи, чужие репо с нашей зависимостью.
- Как shadcn/ui стал ответом по умолчанию: код лежит в проекте и его удобно править, v0 генерировал его по умолчанию,
  есть MCP-реестр компонентов, каждый новый проект добавлял примеров в обучение — цикл крутился сам
  ([pipelinemag](https://pipelinemag.ai/posts/shadcn-ui-base-ui-default-design-system), [shadcndeck](https://shadcndeck.com/blog/rise-of-shadcn-ui-2026)).
  Что из этого берём себе: эффекты как читаемые данные (FXIR уже такой), один официальный путь поставить, MCP и
  skill для поиска и установки, и как можно больше публичных проектов, где эффекты стоят.

### 1.4 GEO/AEO: что работает и что миф

| Тактика | Вердикт | Основание |
|---|---|---|
| Пустить краулеры каждого движка (robots, WAF/CDN) | **Работает, обязательно** | Документировано у Google, OpenAI, Anthropic, Perplexity |
| Заголовок, slug и первый абзац совпадают с тем, как спрашивают | **Работает** | 62% неудач цитирования — несовпадение смысла (AgentGEO); у процитированных заголовков сходство с подзапросами выше |
| Ранжироваться в обычном поиске | Работает по-разному | ~38% цитат AIO из топ-10 Google, у ChatGPT ~8% |
| Конкретика: числа, имена, код, таблицы | Скорее работает | Лабораторно +30–40%, но только для источников низко в выдаче (KDD 2024); перенос между движками нестабилен |
| Свежесть и видимая дата | Скорее работает | Процитированные URL свежее на ~26% |
| Упоминания на чужих площадках | Скорее работает | Упоминания бренда коррелируют с видимостью в AIO (0.66) сильнее ссылок (0.22) |
| schema.org ради ИИ-цитат | **Миф** | Ahrefs, 1 885 страниц: AIO −4.6%, ChatGPT/AI Mode — в пределах шума. Для видео-сниппетов Google schema нужна, это другое |
| llms.txt ради поиска ИИ | **Миф** | 97% файлов без запросов (Ahrefs, 137 тыс. доменов); связи нет (SE Ranking, ~300 тыс.); Google: «игнорирует» |
| Набивка ключевыми словами | **Вредит** | −8–10% (GEO-paper) |
| «Писать кусками для машин» | Миф | Google: не нужно |

Источники: [capitalandcompute](https://capitalandcompute.net/blog/geo-aeo-tactics-that-work-2026), [finseo](https://finseo.ai/blog/geo-techniques-tested),
[visibility.partners](https://visibility.partners/resources/generative-engine-optimization-framework), [citelity (C-SEO Bench)](https://citelity.com/blog/what-is-geo).

### 1.5 llms.txt и Markdown: зачем всё-таки делаем

- Ahrefs: среди тех, кто запрашивал llms.txt, user agent **Claude-Code** был вторым по активности среди ИИ-агентов,
  впереди всех поисковых ботов. Файл читает агент за работой, а не краулер
  ([dev.to/lukeocodes](https://dev.to/lukeocodes/does-llmstxt-work-what-a-year-of-server-logs-says-50io), [primores](https://primores.org/blog/does-llms-txt-work)).
- Mintlify, 2 400 прогонов Claude Code и Codex: на HTML-доках 2.23 запроса в 404 на задачу, на Markdown — 1.42, на
  Markdown со ссылкой на llms.txt — 0.11 ([mintlify benchmark](https://mintlify.com/blog/llms-txt-agent-benchmark)).
  Большое исследование (11 тыс. путей агентов): `.md`-страница даёт +15% найденных нужных страниц; агент, который видел
  страницу в индексе, доходит до неё в 95% случаев, а если индекс обрезан до неё — в 54%. Поэтому **важное — в начало
  llms.txt**. Если в начале HTML стоит комментарий «есть .md и /llms.txt», агент переходит на них в 99% случаев против
  62% ([mintlify 12.2026](https://mintlify.com/blog/how-agents-use-documentation)).
- Gauge: агенты открывают llms.txt в 36.3% сессий, когда продукт уже назван, и в 0.5% — когда ещё выбирают. Доки — 55%
  всего, что агент скачивает, и почти 60% из них — README, setup и quickstart
  ([mintlify о Gauge](https://mintlify.com/library/how-to-make-your-documentation-agent-friendly)). Вывод: **выбор
  выигрывают поиск и репутация, внедрение — доки, llms.txt и MCP.** Нужно и то и другое.

### 1.6 Особенности Китая, Японии и России

- **Baidu:** индексирует зарубежные сайты, ICP-лицензия для ранжирования не нужна. Её требует только хостинг или CDN
  внутри Китая, а для этого нужно китайское юрлицо. Baidu советует открываться за 3 с (лучше за 1 с). Ресурсы,
  заблокированные в КНР (Google Fonts, YouTube-эмбеды, reCAPTCHA), тормозят страницу. Без JS-only контента. Нужна
  верификация в ziyuan.baidu.com по файлу или тегу (CNAME не принимают) и подача URL через API
  ([indexinchina](https://indexinchina.com/baidu/ranking-without-icp), [vertwebsolutions](https://vertwebsolutions.com/baidu-seo-for-foreign-companies)).
  Для китайских ИИ важнее платформы: CSDN, cnblogs, Zhihu, Bilibili, Juejin, сообщества Alibaba/Tencent/Volcano Cloud;
  DeepSeek часто цитирует GitHub ([sanbi](https://sanbi.ai/blog/western-vs-chinese-ai-engines-citation-sources), [zhimahang](https://zhimahang.com/yinjen/articles/where-to-publish-for-ai-citation?lang=en)).
- **Яндекс:** нужны Яндекс.Вебмастер, регион, родной русский текст (машинный перевод Яндекс прямо считает признаком
  низкого качества), hreflang в `<head>` (sitemap для языковых версий Яндекс больше не читает), IndexNow. Поведение
  пользователей влияет на ранжирование. Ключевые слова ищем в Wordstat ([valtariq](https://valtariq.com/blog/yandex-seo-for-exporters), [getcited](https://getcited.marketing/blog/yandex-seo-guidelines)).
- **Япония:** разработчики пишут на Qiita и Zenn; эффекты для Unity продают и раздают на BOOTH (там же Eric VFX и
  VRChat-аудитория). Японский пост о pixelfx повторял фразу «MIT, можно в коммерцию» (см. стратегию запуска).

### 1.7 Кто уже стоит по нашим запросам

- **NixieFX** — web-VFX (three.js + PixiJS), MIT-рантайм, бесплатный редактор, 2 Agent Skills, llms.txt, страницы
  сравнения. Прямой соперник в ответах агентов по three.js ([nixiefx](https://nixiefx.com/nixiefx-vs-particle-systems)).
- **three.quarks** (MIT; мы строим на нём web-рантайм) и **three-nebula** — первое, что находят по «three.js particles».
  Позиция для нас: мы не конкуренты quarks, а «готовые эффекты поверх quarks». Это честно, и это даёт ссылки.
- **Unity:** платные паки Asset Store и Fab, Hovl Studio, Eric VFX Studio (свой сайт с бесплатными паками, понятная
  структура «unity-magic-vfx», «unity-particle-effects»), туториалы на YouTube.
- **Бесплатные спрайты:** vinish.dev/free-vfx и подобные. Это 2D-флипбуки, не 3D, но они стоят по «free vfx».
- 2vfx.online — каталог «50 use cases» со страницей и машиночитаемым API на каждый пункт.

---

## 2. Чеклист по этапам

Приоритет: **P0** — без этого не стартуем; **P1** — сильно помогает; **P2** — когда будут руки.
«Владелец» — нужен Данила (аккаунт, деньги, публичное действие).

### 2.1 Сейчас, пока репо приватный (ничего публичного)

| # | Что | P | Кто |
|---|---|---|---|
| 1 | Решить домен и хостинг (раздел 7). Купить домен заранее: дёшево и защищает имя | P0 | Владелец |
| 2 | Заложить в план сайта (этап 3): страница на эффект, `.md`-двойники, `llms.txt`, `catalog.json`, sitemap, hreflang (раздел 4) | P0 | агент, `lane:no-unity` |
| 3 | Задачи T1–T12 из раздела 3 на доску 4 (поиск, MCP, CLI, ошибки агентам, сниппеты) | P0 | оркестратор |
| 4 | Ключевые слова: Wordstat (ru), Google Trends (относительно), бесплатные генераторы; составить карту (раздел 5) с частотами | P1 | агент + аккаунт Яндекса у Данилы |
| 5 | Базовая линия зонда (раздел 6): какие источники ИИ и агенты называют по нашим фразам **сейчас** | P1 | агент (нужны API-ключи — владелец) |
| 6 | Черновики README, About, topics, описаний npm/UPM/skill/MCP под запросы (раздел 4.6) | P1 | агент |
| 7 | Черновики страниц сравнения: «tavlei-fx и three.quarks», «бесплатные эффекты для Unity: Asset Store, Fab, tavlei-fx» — честно, с плюсами конкурентов | P2 | агент, проверка Данилы |
| 8 | Тексты для CSDN/Zhihu/Juejin/Bilibili и Qiita/Zenn/Habr (публикуются в день запуска и после) | P2 | агент + носители |
| 9 | Вопрос: держать ли имя `tavlei-fx` в npm заглушкой до запуска (раздел 7) | P1 | Владелец |

### 2.2 За 1–3 недели до запуска

| # | Что | P | Кто |
|---|---|---|---|
| 1 | Сайт на временном адресе с `noindex` и закрытым robots. Проверки: HTML без JS содержит текст эффекта; LCP ≤ 2.5 с на телефоне; канонические URL без редиректов | P0 | агент |
| 2 | Прогон агентов на чистой машине (он уже есть в стратегии запуска): добавить проверки «агент нашёл через MCP/CLI», «агент не написал свой ParticleSystem», «агент прочитал .md, а не HTML» | P0 | агент |
| 3 | robots.txt: явно разрешить Googlebot, Bingbot, YandexBot, Baiduspider, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot. Отдельное решение — ботам обучения (GPTBot, ClaudeBot, Google-Extended): **рекомендую разрешить**, мы хотим попасть в обучение моделей | P0 | агент; решение — владелец |
| 4 | Проверить CDN/WAF (Cloudflare Bot Fight Mode и т.п.): не режет ли он ИИ-ботов | P0 | агент |
| 5 | `context7.json`, `server.json` (MCP Registry), `.claude-plugin/marketplace.json`, `skills/*/SKILL.md` — готовы в репо | P0 | агент |
| 6 | Отправить плагин в каталог Claude **из приватного репо**: проверка проходит до публикации, листинг — когда репо станет публичным ([docs](https://claude.com/docs/plugins/submit)). Нужен платный план | P1 | Владелец |
| 7 | Видео-превью эффектов (mp4/webm и постер) для страниц и Open Graph | P0 | агент (рендер) |

### 2.3 День запуска (D0)

Порядок важен: сначала публичный репо и пакеты, потом индексаторы.

| # | Что | P | Кто |
|---|---|---|---|
| 1 | Снять `noindex`, открыть robots, выложить sitemap(ы) | P0 | агент |
| 2 | Google Search Console (доменное свойство, DNS TXT), подать sitemap, «Запросить индексирование» для главной, хабов и топ-20 эффектов | P0 | Владелец (аккаунт), агент готовит список |
| 3 | Bing Webmaster Tools (можно импортировать из GSC) и ключ IndexNow; IndexNow-пинг при каждом деплое (его берут Bing, Яндекс, Seznam, Naver) | P0 | Владелец + агент |
| 4 | Яндекс.Вебмастер: подтвердить, регион, sitemap; Metrica — по решению (cookie-баннер) | P1 | Владелец |
| 5 | Brave: `site:` на search.brave.com через 1–3 дня; форма re-fetch для недостающих ключевых страниц (по одной) | P1 | агент проверяет, подаёт владелец |
| 6 | Baidu ziyuan: подтвердить файлом, подать URL через API (только zh-страницы и главная) | P2 | Владелец |
| 7 | Context7: подать репо на context7.com/add-library, потом заявить права на библиотеку (claim) | P0 | Владелец |
| 8 | DeepWiki: открыть deepwiki.com/tavlei/tavlei-fx, чтобы запустить индексацию; бейдж в README — по решению | P1 | Владелец |
| 9 | MCP Registry: `mcp-publisher publish` (namespace `io.github.tavlei/…` или домен). От него сами подтягиваются Glama, PulseMCP и GitHub MCP Registry | P0 | Владелец (логин GitHub) |
| 10 | skills.sh: одна `npx skills add tavlei/tavlei-fx` с включённой телеметрией (без этого его нет в списке) | P0 | агент на чистой машине |
| 11 | npm publish, PR в OpenUPM (уже в стратегии запуска) | P0 | Владелец |
| 12 | Репо: About, topics, website-ссылка на домен, social preview (раздел 4.6) | P0 | Владелец (права) |

### 2.4 После запуска (недели 1–12)

| # | Что | P |
|---|---|---|
| 1 | Еженедельный зонд (раздел 6) и отчёт ≤ 15 строк | P0 |
| 2 | GSC и Bing: страницы «обнаружено, не проиндексировано» → смотреть, что с контентом; проверить отчёты «Generative AI» и «AI Performance» | P0 |
| 3 | По реальным запросам из GSC/Bing дописывать первые абзацы и FAQ на страницах эффектов (не плодить страницы) | P1 |
| 4 | Публикации на CSDN, Zhihu, Juejin, Bilibili (zh), Qiita, Zenn (ja), Habr (ru), dev.to (en) — туториалы «эффект за 1 минуту в Unity и three.js», не реклама | P1 |
| 5 | Ответы в обсуждениях на Reddit (r/Unity3D, r/threejs, r/gamedev) по делу и с раскрытием авторства | P1 |
| 6 | Видео на YouTube и Bilibili: короткие «как поставить эффект» плюс каталог-шоукейсы (AIO активно цитирует YouTube) | P1 |
| 7 | Пример-репо: `tavlei-fx-examples` (Unity-сцена, Vite-проект). Чужие репо с нашей зависимостью — сигнал для поиска и будущего обучения | P1 |
| 8 | Обновлять каталог и `dateModified`/`lastmod` только при реальных изменениях | P2 |
| 9 | Godot-релиз (этап 6): та же схема (страницы движка, Godot Asset Library) | P2 |

---

## 3. Что встроить в продукт для агентов (предлагаемые задачи)

Все задачи `lane:no-unity`, если не сказано иначе. Ядро у них одно: **поиск по таксономии**. Это одна функция
`search(phrase, filters) → [effect]`, с тестами-фикстурами «фраза → id» на en/ru/zh/ja (этап 3.1 роадмапа). Сайт, MCP,
CLI и skill — только обёртки над ней.

**T1. `catalog.json` — машиночитаемый каталог.**
Что: генерируется при сборке из `effects/` и `taxonomy/`. На эффект: `id`, короткая форма, `role`, `elements[]`,
`styles[]`, `lifecycle`, `attach`, `perf`, синонимы (en/ru/zh/ja), `url`, `md_url`, `preview` (poster, mp4),
`snippets.unity`, `snippets.threejs`, `version_added`. Плюс JSON Schema и `$schema`.
Готово, когда: файл лежит на сайте по `/catalog.json` и в npm-пакете; схема проверяется в `scripts/check`; есть тест:
каждый опубликованный эффект есть в каталоге, и каждый `url` отдаёт 200 на собранном сайте.

**T2. Стабильные URL и id на каждый эффект.**
Что: `/{lang}/effects/{role}/{variant}/` (например, `/en/effects/projectile/orb/`). Стихии и стили — якоря и вкладки
на той же странице, не отдельные страницы (см. 4.3). Если id переименовали, старый URL отдаёт 301 по таблице алиасов.
Готово, когда: тест сборки ловит дубли и пустые страницы; таблица алиасов есть и проверяется; у каждого id ровно один
канонический URL.

**T3. Markdown-двойники и llms.txt.**
Что: на каждую страницу — `…/index.md` (то же содержание: описание, параметры, код). Корневой `/llms.txt`: в начале
3–4 строки инструкции агенту («как поставить», «как искать», ссылка на MCP/CLI), затем самые нужные страницы
(quickstart Unity, quickstart three.js, поиск, API), затем каталог по ролям. `/llms-full.txt` — всё вместе. В
`<head>` HTML — комментарий и `<link rel="alternate" type="text/markdown">`. Запрос на несуществующий `.md` отдаёт 404
в Markdown со ссылками на llms.txt и 3 похожие страницы.
Готово, когда: проверка сборки — каждый HTML имеет `.md`, каждый `.md` ссылается на `/llms.txt`; корневой llms.txt
≤ ~8 KB (догадка; дальше — вложенные индексы); есть тест на 404.

**T4. MCP-сервер `tavlei-fx`** (npm, stdio, `npx -y tavlei-fx mcp`; по решению владельца — ещё удалённый read-only
endpoint).
Инструменты (с префиксом, ≤ 5 штук):
- `tavlei_fx_search_effects(query, engine?, element?, style?, role?, limit=10)` → короткий список: `id`, имя, роль,
  стихии, стили, URL превью, одна строка «когда использовать». Фраза на любом из 4 языков.
- `tavlei_fx_get_effect(id)` → полная карточка: параметры, фазы и события (`hit`), бюджет perf, сниппеты для обоих
  движков, ссылка на .md.
- `tavlei_fx_install(engine: "unity"|"threejs", project_path?)` → **инструкция**, а не действие: точная строка в
  `Packages/manifest.json` или команда npm и проверка, что пакет встал. Писать в файлы будет сам агент. Сервер ничего
  не меняет: annotations `readOnlyHint: true`.
- `tavlei_fx_list_facets()` → значения осей (роли, стихии, стили) с синонимами — чтобы агент не выдумывал значения.
Описания: первая фраза говорит, что делает и когда звать (Claude Code обрезает описание до 2 048 символов); вторая —
когда звать другой инструмент; дальше — что вернётся. Ответы короткие по умолчанию, `response_format: "detailed"` по
запросу ([Anthropic: writing tools for agents](https://anthropic.com/engineering/writing-tools-for-agents)).
Готово, когда: eval из 40 фраз (10 на язык) — правильный id в топ-3 у ≥ 90% (догадка, порог ставит Данила); каждый
ответ ≤ 2k токенов; есть `server.json` для MCP Registry (описание ≤ 100 символов) и `mcpName` в package.json; `tools/list`
отдаётся в стабильном порядке.

**T5. CLI `npx tavlei-fx`.**
Команды: `search "<фраза>" [--json]`, `show <id> [--json]`, `snippet <id> --engine unity|threejs`, `doctor` (находит
движок проекта, версию пакета, URP; печатает, чего не хватает). Это для агентов без MCP (Codex и Cursor часто просто
запускают shell). Внутри — тот же поиск, что в T4.
Готово, когда: `--json` стабилен и описан схемой; коды выхода задокументированы; работает офлайн по каталогу из пакета.

**T6. Ошибки, по которым агент сам исправляется.**
Что: неизвестный id в `Fx.Play("projectil/orb")` или `fx.play('…')` → ошибка с подсказкой «Did you mean
`projectile/orb`? Search: `npx tavlei-fx search "…"`» и ссылкой на страницу; неизвестная стихия или стиль → список
допустимых для этого эффекта; URP не найден → что поставить. Тексты на английском, одна строка «что не так» и одна
«что сделать».
Готово, когда: тесты на каждый тип ошибки в обоих рантаймах (C# и TS); проверка «до/после» — агент на чистом проекте
исправляет опечатку в id за один шаг (прогон из 2.2.2).

**T7. Типы, которые подсказывают id.**
Что: TS — `type EffectId = 'projectile/orb' | …` и `Element`, генерируются из каталога; C# — `FxIds.Projectile.Orb`
(константы) рядом со строковым API. Автодополнение подсказывает id и человеку, и агенту в IDE.
Готово, когда: генерируется из каталога в сборке; `tsc` ловит опечатку в id; в C# есть тест компиляции константы.

**T8. Сниппет для AGENTS.md пользователя.**
Что: на сайте и в README блок «Paste into your AGENTS.md»: 6–10 строк (как искать эффект, как играть, где события
`hit`, ссылка на llms.txt). То же как Cursor rule `.cursor/rules/tavlei-fx.mdc` (обязательно `.mdc` с frontmatter:
обычные `.md` в этой папке Cursor игнорирует). Claude Code читает AGENTS.md, если нет CLAUDE.md (с версии 2.1.277).
Готово, когда: файл генерируется вместе с T1; прогон с Cursor и Codex по 5 фразам проходит без MCP.

**T9. Skills: имена для поиска.**
Что: на skills.sh агент при поиске (`npx skills find`) видит только `owner/repo@skill-name` и число установок, без
description ([dev.to](https://dev.to/cooleryu/what-i-learned-shipping-an-agent-skill-to-skillssh-the-search-api-drops-descriptions-and-snyk-5a0f)).
Поэтому slug должен говорить сам за себя: предлагаю `tavlei-fx` → **`game-vfx-unity-threejs`** или
`tavlei-fx-game-effects` (решение — владелец), автор — `tavlei-fx-author`. В description — слова, по которым ищут:
VFX, particle effects, Unity, three.js, free, MIT, fire/ice/explosion…; внутренние skills помечены `metadata.internal: true`.
Готово, когда: `npx skills add tavlei/tavlei-fx --list` показывает только публичные skills; проверка Snyk/Socket на
skills.sh зелёная.

**T10. `context7.json` и DeepWiki.**
Что: `context7.json` в корне: `projectTitle`, `description` (≤ 500 символов, со словами запросов), `folders: ["docs",
"skills"]`, исключить `effects/**` json и `tools/`, `rules` (3–5 правил: «ищи эффект через …», «не пиши свой
ParticleSystem, если в каталоге есть эффект»). Для DeepWiki — понятная структура `docs/`.
Готово, когда: файл проходит `$schema`; после запуска Context7 отдаёт наш quickstart на запрос «tavlei-fx unity
install».

**T11. Сниппеты на каждый движок и «фраза для агента».**
Что: на каждой странице эффекта — вкладки Unity (C#), three.js (TS), позже Godot; кнопки «копировать код» и
«копировать фразу для агента» (уже есть в стратегии запуска). Сниппеты генерируются из каталога и **компилируются в
тестах**.
Готово, когда: CI собирает каждый сниппет (TS — `tsc`, C# — компиляция в лейне Unity пачкой); ни один сниппет не
пишется руками.

**T12. Eval «агент выбирает нас» — часть релизной проверки.**
Что: 20 задач («add a fire explosion when the enemy dies», «ледяная волна вокруг игрока», «冰霜新星», 「ヒットエフェクトを追加」)
× (Claude Code, Codex, Cursor) на чистых проектах: в одном есть установленный skill/MCP, в другом нет. Считаем:
поставил наш пакет / написал свой код / взял другое; нашёл ли нужный id. Агенты без звука; Unity не запускается —
смотрим только на `manifest.json` и код.
Готово, когда: скрипт-раннер и отчёт есть, результат до/после виден на одних и тех же задачах; это та же база, что
зонд в разделе 6 (режим «coding agent»).

---

## 4. Сайт: структура и классическое SEO

### 4.1 Домен

- **Рекомендация: свой домен.** Ссылки на `*.github.io` набирают авторитет адреса, который не наш. Переезд потом
  стоит позиций и ломает ссылки. Брать домен до первых ссылок; GitHub Pages сам отдаёт 301 со старого адреса
  ([zerotaken](https://zerotaken.com/en/blog/does-your-open-source-project-need-its-own-domain-github-pages-vs-a-real-domain),
  [rankbox](https://rankbox.xyz/blog/github-pages-seo)).
- **Решено (Данила, 04.12.2026): домен `tavlei.com`, уже куплен.** Схема `tavlei.com/fx/` — решение Claude по
  рекомендации ниже (сила домена общая со студией). Варианты, которые рассматривались:
  - `tavlei.<tld>/fx/` — подпапка домена студии: сила домена общая с сайтом студии и игр, бренд tavlei. Подходит, если
    сайт студии на том же хосте (один статический проект на Cloudflare Pages).
  - `fx.tavlei.<tld>` — поддомен: проще развести, но поисковики считают его отдельным сайтом.
  - Отдельный `tavleifx.dev` или похожий — короче для пакета, но бренд студии растёт хуже.
  - Моя рекомендация: **`tavlei.<tld>` + `/fx/`**, если сайт студии будет; иначе `fx.tavlei.<tld>`.
- Хостинг: Cloudflare Pages (по стратегии запуска — пока репо приватный; бесплатно) или GitHub Pages после запуска.
  Для Китая: без китайского юрлица хостинг в КНР закрыт. Оставляем зарубежный хостинг, убираем заблокированные ресурсы,
  проверяем скорость из Китая.

### 4.2 Дерево сайта

```
/                       → x-default: выбор языка или en
/{lang}/                lang ∈ en, ru, zh, ja (zh = zh-Hans)
  /                     главная: что это, 3 строки установки, сетка эффектов, поиск
  /effects/             каталог с фильтрами (поиск — JS, но первый экран списка в HTML)
  /effects/{role}/      хаб роли: «Projectile effects for Unity and three.js» (41 роль; индексируем только с ≥ N эффектов — догадка N=3)
  /effects/{role}/{variant}/   страница эффекта (главная SEO-единица)
  /elements/{element}/  хаб стихии: «Free fire effects for Unity and three.js» (20 стихий; тот же порог)
  /styles/{style}/      хаб стиля: toon, realistic, …
  /unity/               лендинг движка: установка, API, URP, бейк в prefab
  /threejs/             лендинг движка: npm, WebGPU/WebGL2, R3F (если будет)
  /godot/               после этапа 6
  /docs/…               quickstart, API, FXIR, авторинг, флипбук-экспорт
  /agents/              MCP, CLI, skills, AGENTS.md-сниппет, llms.txt — «как пользоваться через агента»
  /compare/…            честные сравнения (с плюсами конкурентов)
/llms.txt /llms-full.txt /catalog.json /sitemap-index.xml /robots.txt
```

### 4.3 Страница эффекта (шаблон)

1. `<title>`: «Fire Orb Projectile — free 3D VFX for Unity & three.js | tavlei-fx». H1 — имя эффекта.
2. Первый абзац (≤ 160 символов): что это, для какой игровой ситуации, движки, MIT. Это и meta description.
3. **Видео-превью** выше сгиба, крупно (mp4/webm, autoplay muted loop, `poster`). Постер — элемент LCP. Живой WebGL
   стартует после загрузки, когда блок виден или по клику. Место под canvas зарезервировано (CLS 0).
4. Переключатели стихии и стиля — смена видео и кода на месте, без новых индексируемых URL. Варианты стихий
   перечислены текстом.
5. Код: вкладки Unity / three.js; «копировать фразу для агента».
6. Параметры и события (`hit`, фазы), бюджет perf (мобилка/ПК), крепление, камера.
7. «Также ищут как»: синонимы из таксономии **на языке страницы** (короткий абзац, не облако тегов).
8. Похожие эффекты (та же роль, та же стихия), цепочки (`bundle/*`).
9. Лицензия, provenance текстур, дата изменения.
10. JSON-LD: `VideoObject` (name, thumbnailUrl, uploadDate, contentUrl, duration) — чтобы видео попадало в поиск по
    видео Google: видео должно быть **главным содержимым** страницы
    ([onely](https://onely.com/blog/why-care-about-video-indexing), [seo.video](https://seo.video/guides/video-seo)).
    `BreadcrumbList`. `SoftwareSourceCode` — по желанию (на цитирование ИИ не влияет). **HowTo и FAQ не размечаем:**
    Google убрал HowTo-сниппеты и сузил FAQ ещё в 2023.
11. Open Graph: `og:image` = постер 1200×630; `og:video` = mp4. Twitter card `summary_large_image` (player-карты
    требуют одобрения — не тратим время).
12. Видео-sitemap (thumbnail, title, description, content_loc) — отдельный файл.

**Защита от «scaled content abuse».** Google наказывает массовые страницы без уникальной ценности, кто бы их ни делал
([SEJ](https://searchenginejournal.com/good-vs-bad-pseo-learnings-from-a-decade-of-building-scalable-content-engines), [prolinkage](https://prolinkage.com/insights/programmatic-seo-without-thin-pages)).
Правила:
- одна страница на id, а не на каждую ячейку каталога (стихия × стиль × сила дали бы десятки тысяч тонких страниц);
- `noindex`, пока у страницы нет своего видео, описания и рабочего кода (проверка в сборке, не блокировать в robots);
- хаб индексируем, только когда в нём ≥ N эффектов (N — догадка);
- выпускаем волнами: сначала хабы и топ эффектов по спросу, смотрим индексацию по sitemap на каждый шаблон, потом
  остальное.

### 4.4 Языки и hreflang

- Отдельные URL `/en/ /ru/ /zh/ /ja/`; hreflang `en`, `ru`, `zh-Hans`, `ja` + `x-default`; списки взаимные и одинаковые
  на всех версиях. Для Яндекса hreflang **в `<head>`** (sitemap для языков он не читает), для Google — где удобно
  (одного способа достаточно).
- Синонимы из таксономии — источник ключевых слов, **не текст страницы**. Описание каждой языковой версии пишется
  отдельно (агент-переводчик + проверка носителем). Пока нет проверки — `noindex` на этом языке. У таксономии уже есть
  поле `synonyms_unverified`; на страницу идут только `synonyms`.
- Машинный перевод без проверки — прямой риск у Яндекса и у Google (перевод как «automated transformation»).
- Код, id, команды не переводим.
- Порядок запуска языков (рекомендация): en (весь каталог) → zh и ja (главная, лендинги движков, хабы, топ эффектов —
  туда идёт волна zh/ja из стратегии запуска) → ru (то же). Решение — Данила.

### 4.5 Скорость WebGL-страниц

- LCP — постер или текст, не canvas (canvas не считается элементом LCP). Цель: LCP ≤ 2.5 с, INP ≤ 200 мс, CLS ≤ 0.1
  (пороги web.dev).
- three.js и рантайм — отдельный чанк, грузится по IntersectionObserver; на страницах каталога одновременно играет
  одно живое превью, остальное — видео.
- Пауза рендера вне экрана, `setPixelRatio(min(dpr, 2))`, KTX2 для текстур.
- Тест «без JS»: текст, ссылки и код видны (Brave и Baidu JS не исполняют).
- Шрифты свои или системные (без Google Fonts — блок в КНР).

### 4.6 GitHub, npm, OpenUPM: поля, по которым ищут

- **GitHub:** поиск по репо смотрит только **имя, описание и topics**; README — только с `in:readme`. Описание
  становится `<title>` и сниппетом в Google ([rankbox](https://rankbox.xyz/blog/github-seo), [codetrendy](https://codetrendy.com/blog/github-repository-topics-description-search)).
  - Описание (черновик): «Free MIT library of 3D game VFX for Unity 6 URP and three.js: projectiles, explosions, slashes, auras. Find an effect by phrase; works with Claude Code, Codex, Cursor.»
  - Topics (до 20): `vfx`, `game-vfx`, `visual-effects`, `particle-effects`, `particles`, `unity`, `unity3d`, `urp`,
    `threejs`, `webgpu`, `webgl`, `game-effects`, `gamedev`, `shaders`, `three-quarks`, `agent-skills`, `claude-code`,
    `mcp-server`, `free-assets`, `godot` (после Godot). Сейчас в стратегии их 7 — расширить.
  - README: первые 160 символов = описание; H2 в форме вопросов («How do I add a fire effect in Unity?») — их удобно
    цитировать; в alt у гифок — что на них.
  - `.github/profile/README.md` организации tavlei: репо по задачам, ссылка на сайт и игры.
- **npm:** поиск — OpenSearch по name, description, keywords и README, без субъективного ранжирования, кроме
  понижения новых и спамных пакетов ([npm docs](https://github.com/npm/documentation/commit/cd82361c1039b22393a5d8a16b6e8313761fa7ff)).
  `keywords`: `vfx`, `particles`, `particle-effects`, `threejs`, `three`, `webgpu`, `game-effects`, `visual-effects`,
  `three.quarks`, `explosion`, `fire`, `magic`, `mcp`. `homepage` — домен, `repository` — GitHub.
- **OpenUPM / Unity:** в `package.json` UPM — `displayName` «tavlei-fx — Free 3D VFX», `keywords`, `description`;
  OpenUPM берёт их и README.

---

## 5. Карта ключевых слов по языкам

**Частоты не получены.** У бесплатных источников, которые я проверил, чисел для этих запросов нет; платные инструменты
(Ahrefs, Semrush) и Google Keyword Planner требуют аккаунт. Как получить числа:
Яндекс Wordstat (ru, бесплатно с Яндекс ID), Google Trends (относительные сравнения en/ja), Google Keyword Planner
(нужен аккаунт Google Ads, без трат), Bing Keyword Research в BWT (бесплатно), 百度指数 (аккаунт Baidu). Самое точное —
GSC и Bing через 4–8 недель после запуска. Колонка «Спрос» ниже — **догадка по силе темы**: H (высокий), M, L.

Принцип: одна группа запросов → одна страница-цель. Синонимы берём из `taxonomy/*.yaml` (поле `synonyms`).

### EN
| Группа запросов | Примеры | Спрос (догадка) | Страница |
|---|---|---|---|
| Бесплатные эффекты Unity | unity vfx free, free unity particle effects, unity effects pack free, urp vfx free | H | `/en/unity/` + хабы |
| По стихии | unity fire effect, unity explosion effect, ice effect unity, lightning vfx unity | H | `/en/elements/{element}/` |
| По роли | projectile vfx, slash effect unity, hit effect unity, magic circle unity, aura effect, portal effect | M–H | `/en/effects/{role}/` |
| three.js | three.js particle effects, three.js explosion, three.js fire effect, threejs vfx, webgpu particles | M | `/en/threejs/` + хабы |
| Стиль | toon vfx unity, stylized vfx, anime vfx unity, realistic explosion unity | M | `/en/styles/{style}/` |
| Агенты | claude code unity vfx, ai add particle effect unity, mcp vfx, agent skills game effects | L, растёт | `/en/agents/` |
| Сравнение | three.quarks examples, three.quarks vs three-nebula, asset store vfx alternatives free | L–M | `/en/compare/…` |
| Бренд | tavlei fx, tavlei | L→ | главная |

### RU
| Группа | Примеры | Спрос (догадка) | Страница |
|---|---|---|---|
| Эффекты Unity бесплатно | эффекты для unity бесплатно, частицы unity, vfx unity, система частиц unity | M | `/ru/unity/` |
| Стихия | эффект огня unity, взрыв unity, эффект молнии, магические эффекты unity | M | `/ru/elements/…` |
| Роль | эффект попадания unity, эффект удара, снаряд unity эффект, портал эффект | L–M | `/ru/effects/…` |
| three.js | частицы three.js, эффекты three.js | L | `/ru/threejs/` |
Wordstat проверит формы слов; Яндекс склоняет сам, точная форма важна в title и H1.

### ZH (简体)
| Группа | Примеры | Спрос (догадка) | Страница / площадка |
|---|---|---|---|
| 免费特效 | unity 特效 免费, unity 粒子特效, unity 技能特效, 游戏特效 素材 | H | `/zh/unity/` + **CSDN, Bilibili** |
| 受击/技能 | 受击特效, 命中特效, 打击特效, 技能特效, 刀光特效 | M–H | `/zh/effects/…` |
| 元素 | 火焰特效, 爆炸特效, 冰霜特效, 闪电特效 | M | `/zh/elements/…` |
| three.js | three.js 粒子, three.js 特效, threejs 爆炸效果 | M | `/zh/threejs/` + Juejin |
Для китайских ИИ главная цель — статьи и видео на платформах. zh-страницы сайта — опора для DeepSeek и Baidu.

### JA
| Группа | Примеры | Спрос (догадка) | Страница / площадка |
|---|---|---|---|
| 無料エフェクト | unity エフェクト 無料, unity パーティクル, エフェクト素材 無料, 商用利用可 | H | `/ja/unity/` + Qiita/Zenn, BOOTH (решение) |
| 演出 | ヒットエフェクト, 被弾エフェクト, 斬撃エフェクト, 魔法陣 エフェクト | M | `/ja/effects/…` |
| 属性 | 炎 エフェクト, 爆発 エフェクト, 雷 エフェクト | M | `/ja/elements/…` |
| three.js | three.js パーティクル, three.js エフェクト | L–M | `/ja/threejs/` |
«商用利用可» (можно в коммерцию) и «MIT» — в первый абзац ja-страниц.

---

## 6. Как мерить

### 6.1 Классические панели (бесплатно)
- **Google Search Console:** показы, клики, позиции; отчёт **Generative AI** (показы и, с 01.12.2026, клики из AI
  Overviews и AI Mode; без Gemini app); индексация по sitemap на каждый шаблон ([SEJ](https://searchenginejournal.com/google-openai-and-microsoft-now-report-ai-visibility-and-each-one-counts-something-different/599330), [brainpan](https://brainpan.ai/blog/search-console-generative-ai-insights)).
- **Bing Webmaster Tools:** то же для Bing и отчёт **AI Performance** (цитаты в Copilot и партнёрах, grounding-запросы,
  citation share).
- **Яндекс.Вебмастер**, **Baidu ziyuan** — индексация и запросы.
- **ChatGPT Business Hub** (с 11.2026, бета, для подтверждённых бизнесов) — упоминания в ChatGPT. Решение владельца.
- **Аналитика сайта:** Cloudflare Web Analytics (без cookie) + логи. В логах смотреть user agents: `OAI-SearchBot`,
  `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `Claude-Code`, `PerplexityBot`, `Perplexity-User`, `Bingbot`,
  `Googlebot`, `YandexBot`, `Baiduspider`. Рефереры: chatgpt.com, perplexity.ai, claude.ai, copilot.microsoft.com,
  gemini.google.com.
- **GitHub traffic API** хранит только 14 дней — ежедневный cron в файл **с первого дня публичности** (это уже есть в
  стратегии запуска).
- npm downloads API, статистика OpenUPM, бейдж и страница skills.sh, Glama (статус MCP), звёзды по дням.

### 6.2 Зонд «нас называют?» (только дизайн, код — отдельная задача)

Где: `tools/discoverability/probe/`. Запуск раз в неделю; перед запуском — базовая линия.

**Входы:**
- `prompts.yaml`: ~40 фраз × 4 языка (en, ru, zh, ja) ≈ 160. Поля: `id`, `lang`, `intent` (generic_need /
  engine_specific / element / role / agent_task / comparison / brand), `text`, `expect_ids` (какие наши эффекты
  уместны). Фразы — общие вопросы, без личных данных. Примеры: «free fire explosion effect for Unity URP»,
  «three.js magic projectile effect library», «бесплатные эффекты частиц для unity», «unity 技能特效 免费 开源»,
  「Unity ヒットエフェクト 無料 商用」, «add an ice nova when the boss lands (Unity)».
- `engines.yaml`, режимы:
  1. **Ответы ИИ с веб-поиском (API):** Anthropic Messages + `web_search` (Claude), OpenAI Responses + `web_search`,
     Gemini + Google Search grounding, Perplexity API. По решению — китайские (DeepSeek, Qwen) через их API.
     Ответы API могут отличаться от ответов в приложениях (так, у API ChatGPT на Reddit было 0% цитат,
     [afterlaunch](https://afterlaunch.io/journal/what-sources-do-ai-answer-engines-cite)). Это учитываем в
     интерпретации; скрейпинг приложений (сторонние API, ~$0.2 за ответ) — только по решению владельца.
  2. **Выдача поиска:** Brave Search API (ближе всего к Claude), позиция нашего домена и репо в топ-20. Google — по своим
     данным из GSC; SERP-API — платный, по решению. Публичный Bing Search API, насколько я знаю, закрыт в 2025 —
     проверить; Bing мерим через BWT.
  3. **Coding-агенты:** `claude -p` и `codex exec` в одноразовых проектах (`fixtures/unity-min/` — только
     `Packages/manifest.json` и пара скриптов, Unity не запускается; `fixtures/vite-three/`). Две ветки: «без
     наших skill/MCP» и «с ними». Это тот же раннер, что T12.
- 3 прогона на фразу и движок за неделю (ответы ИИ плавают: в одном замере повторялось лишь ~40% цитируемых доменов).

**Что сохраняем:** `results/YYYY-WW.jsonl`, по строке на прогон: `prompt_id, lang, engine, model, run, ts, answer_text,
cited_urls[], mentioned_brands[], our_mention (bool), our_citation (bool, домен/github.com/tavlei/npm), first_position,
competitors_named[]`; для агентов: `installed_ours, wrote_own_particles, other_lib, picked_id, correct_id`.
Сырые ответы храним всегда: определения поменяются — пересчитаем.

**Метрики (на движок и язык, по неделям):** доля упоминаний (mention rate), доля цитат (citation rate), средняя
позиция первого упоминания, доля голоса против конкурентов (NixieFX, three.quarks, Hovl, Asset Store),
**доля установок агентом** (adoption rate) и доля «написал сам» (DIY rate). Интервалы Уилсона: на 150 ответах при доле
~30% шум около ±4 п.п., поэтому верим только сдвигу, который держится 3–4 недели
([searlo](https://searlo.tech/blog/track-brand-visibility-in-ai-answers), [mentionx](https://mentionx.ai/learn/tools/build-own-ai-visibility-tracker-apis)).

**Стоимость:** ~160 фраз × 3 прогона × 4 API ≈ 1 900 вызовов в неделю. Порядок — десятки долларов в месяц
(**догадка**, зависит от моделей; снизить можно меньшим набором для zh/ja или прогонами раз в 2 недели). Агентные
прогоны дороже: 20 задач × 2 агента × 2 ветки ≈ 80 прогонов, раз в 2 недели (догадка).

**Правила:** ключи API в переменных окружения, не в репо; в запросы не попадают данные студии и людей; раннер
тихий и закрывает свои процессы; отчёт ≤ 15 строк.

---

## 7. KPI (все — догадки, цели ставит Данила)

| Метрика | Ориентир-догадка | Когда смотреть |
|---|---|---|
| Доля опубликованных эффектов в индексе Google (GSC) | ≥ 70% | 6 недель после запуска |
| Страницы в индексе Bing, Яндекса, Brave (`site:`) | ≥ 50% | 4–6 недель |
| Топ-10 Google хотя бы по 10 небрендовым запросам (en) | 10 запросов | 3 месяца |
| Доля упоминаний в ответах ИИ с поиском (en, generic_need) | ≥ 20% | 2 месяца |
| Доля установок coding-агентом **с** нашим skill/MCP | ≥ 90% | на релизной проверке |
| Доля установок coding-агентом **без** skill/MCP (только поиск) | ≥ 10% к 3-му месяцу | ежемесячно |
| Доля «написал сам» при наличии нашего skill | ≤ 10% | релизная проверка |
| Клики из AI Overviews/AI Mode (GSC) | считать, без цели | ежемесячно |
| Рефералы с chatgpt/perplexity/claude | считать, без цели | ежемесячно |
| Context7: наш quickstart в ответе на «tavlei-fx unity» | да/нет | неделя после запуска |

---

## 8. Что решает только Данила

1. ~~**Домен**~~ — решено 04.12: `tavlei.com` (куплен), сайт библиотеки на `tavlei.com/fx/` (решение Claude).
2. **Хостинг:** Cloudflare Pages или GitHub Pages; нужна ли Метрика и cookie-баннер.
3. **Боты обучения** (GPTBot, ClaudeBot, Google-Extended): разрешать (моя рекомендация — да, ради попадания в модели)
   или нет.
4. **Языки сайта и порядок** (en → zh/ja → ru?) и кто проверяет переводы: носители, бюджет, сроки.
5. **Аккаунты и подачи, которые делает владелец:** GSC, Bing WMT, Яндекс.Вебмастер, Baidu (нужна верификация
   личности), Context7 (claim), DeepWiki, MCP Registry (namespace `io.github.tavlei` или домен), каталог Claude
   (платный план), OpenUPM, npm.
6. **Резерв имени в npm заглушкой до запуска** — да или нет (риск занятия имени против «засветить» имя раньше).
7. **Удалённый MCP-сервер** (Cloudflare Workers, бесплатный тариф — догадка) или только локальный `npx`. Удалённый
   нужен для каталога Claude «MCP connector» и claude.ai без Claude Code.
8. **Slug публичного skill:** `tavlei-fx` (бренд) или описательный (`game-vfx-unity-threejs`), см. T9.
9. **Бесплатные листинги на маркетплейсах:** Unity Asset Store (бесплатный пакет), itch.io, Fab, BOOTH (Япония). Их
   страницы сами хорошо стоят в Google по «free unity vfx». Нужны аккаунты издателя и проверка, совместимы ли их
   условия с MIT.
10. **Бюджет на измерение:** API зонда (догадка — десятки долларов в месяц), платные SEO-инструменты (Ahrefs/Semrush
    ~$100+ в месяц — моя рекомендация: пока не нужны), скрейпинг ответов приложений.
11. **Страницы сравнения с конкурентами** (NixieFX, three.quarks, паки Asset Store): публиковать ли и в каком тоне.
12. **Телеметрия в CLI/MCP:** рекомендую не собирать (хватит npm, skills.sh и логов сайта).
13. **Китайские и японские платформы** (CSDN, Zhihu, Bilibili, Juejin, Qiita, Zenn): чей аккаунт и кто пишет.

---

## 9. Источники (основные)

Индексы ИИ: depra.ai/blog/which-search-index-does-each-ai-engine-use · rankry.ai/blog/which-search-index-each-ai-engine-uses ·
offpageatlas.com/learn/ai-engine-indexes · merj.com/blog/how-brave-search-discovers-new-pages · seokit.biz/learn/playbooks/rank-in-brave-search
Что цитируют: parse.gl/research/github-repos-and-docs-architecture-in-ai-search · sorank.com/data/stack-overflow-ai-citation-study ·
usenotra.com/blog/where-ai-answers-get-their-sources · afterlaunch.io/journal/what-sources-do-ai-answer-engines-cite ·
searchengineland.com/geo-experiments-challenge-conventional-ai-visibility-advice-488342
Агенты и выбор библиотек: amplifying.ai/research/how-ai-coding-agents-choose-your-stack · promptwatch.com/blog/how-ai-coding-agents-choose-sdks ·
airanklab.com/blog/ai-coding-assistant-recommendations · agenttrustapi.com/guides/how-coding-agents-choose-tools ·
installrate.com/winners/shadcn-ui · pipelinemag.ai/posts/shadcn-ui-base-ui-default-design-system
GEO: capitalandcompute.net/blog/geo-aeo-tactics-that-work-2026 · finseo.ai/blog/geo-techniques-tested · citelity.com/blog/what-is-geo ·
arxiv.org/abs/2611.01126 (LIVE-GEO)
llms.txt и доки для агентов: siteiz.com/learn/does-llms-txt-work · primores.org/blog/does-llms-txt-work · digraph.dev/blog/does-llms-txt-work ·
mintlify.com/blog/llms-txt-agent-benchmark · mintlify.com/blog/how-agents-use-documentation · mintlify.com/library/how-to-make-your-documentation-agent-friendly
Поверхности для агентов: context7.mintlify.dev/docs/library-owners · modelcontextprotocol.org/registry/quickstart ·
afterlaunch.io/journal/where-to-list-your-mcp-server · claude.com/docs/directory/publish · code.claude.com/docs/en/plugins/publish ·
thefrontierwire.com/articles/npx-skills-and-skills-sh · dev.to/cooleryu (skills.sh search) · aicraftbook.com/mcp/deepwiki-mcp ·
openai.com/index/agentic-ai-foundation (AGENTS.md) · koru.do/en/blog/agents-md-vs-claude-md · swytchcode.com/content/cursor-outdated-api-calls ·
anthropic.com/engineering/writing-tools-for-agents · fenbs.ai/blog/mcp-tool-descriptions
Классическое SEO: rankbox.xyz/blog/github-pages-seo · rankbox.xyz/blog/github-seo · codetrendy.com/blog/github-repository-topics-description-search ·
zero-to-1000.com/platforms/npm/growing · onely.com/blog/why-care-about-video-indexing · seo.video/guides/video-seo ·
studio-merlin.com/blog/3d-website-performance-seo · searchenginejournal.com (pSEO) · prolinkage.com/insights/programmatic-seo-without-thin-pages ·
safeguard.sh (hreflang docs) · yangworks.dev (multilingual static)
Китай, Яндекс: indexinchina.com/baidu/ranking-without-icp · vertwebsolutions.com/baidu-seo-for-foreign-companies · sanbi.ai/blog/western-vs-chinese-ai-engines-citation-sources ·
zhimahang.com (11 engines) · howgeo.net/blog/six-engines-two-thousand-citations · valtariq.com/blog/yandex-seo-for-exporters · getcited.marketing/blog/yandex-seo-guidelines
Измерение: claudefolio.com/guides/see-ai-overview-and-copilot-citations-of-your-site · searchenginejournal.com (AI visibility reports, 12.2026) ·
mentionx.ai/learn/tools/build-own-ai-visibility-tracker-apis · searlo.tech/blog/track-brand-visibility-in-ai-answers · cloro.dev/blog/ai-citation-tracking
Конкуренты: nixiefx.com/nixiefx-vs-particle-systems · ericvfxstudio.com · vinish.dev/free-vfx · 2vfx.online/effects/research
