# Until Then: build handoff

Hackathon: northstar (DCTRL, Vancouver), Sat Dec 5 2026.
Code freeze 1:50 pm. Devpost submitted by 2:25 pm. Demo-ready 2:45 pm.
Plan doc: https://claude.ai/artifact/GXZU7kHD1suGvkgHzLXtQF

**This repo is the source of truth.** If the plan doc, chat or memory disagrees with
this file or the code, the repo wins. Record decisions here (or in the code) in the
same commit that makes them.

## What we're building

Until Then is a shared advent calendar for two people apart. It counts down to the
day they meet. Each door holds an 8-bit pixel-art "future memory" one person made
for the other from a photo and one line ("Dancing on the beach again, just us").
Logging a one-line check-in on your own goal opens today's door.

Sponsors:
- **Figma Weave** (target prize): makes every scene. Photo + line -> 8-bit still ->
  animated loop -> chiptune -> merged clip.
- **Magic Patterns**: generates the UI screens; export React + Tailwind into this app.

## Rules for working on this codebase

- Keep code plain and readable. No clever abstractions, no extra libraries unless needed.
- TypeScript, Next.js 16 App Router, Tailwind 4 (read `AGENTS.md`: Next 16 differs from older docs).
  Supabase client lives in `src/lib/supabase.ts` (server only). Server code uses the Supabase service key;
  the browser never talks to Supabase or Weave directly.
- No login. Each person has a private link `/c/<personId>` (random UUID).
- No debug flags or hidden buttons in the UI. Real dates drive what is locked.
- Every screen must work on a 390 px phone.
- Test on the deployed Vercel URL, not just localhost.
- Ownership: Dishaa (designer) designs the screens and art and sends files (PNG/SVG,
  Magic Patterns exports); she does not use the repo. Derek builds everything in code.
  Her art goes in `public/art/` under the names she uses; components follow her designs.

## Setup

1. `npx create-next-app@latest until-then --ts --tailwind --app --eslint --src-dir --import-alias "@/*"`
2. `npm install @supabase/supabase-js`
3. Push to GitHub, import into Vercel, confirm the live URL loads on a phone.
4. Supabase: new project -> SQL editor -> run `supabase/schema.sql`.
   Storage -> new bucket `media`, **public**.
5. Env vars (Vercel + `.env.local`; template in `.env.example`):
   - `SUPABASE_URL` = Project Settings -> API -> Project URL
   - `SUPABASE_SERVICE_KEY` = Project Settings -> API -> service_role key (server only)
   - `WORKER_SECRET` = any long random string (`openssl rand -hex 24`)

## schema.sql

Canonical copy: `supabase/schema.sql`. Keep this block identical when the schema changes.

```sql
create table calendars (
  id uuid primary key default gen_random_uuid(),
  title text not null,               -- "our winter trip"
  start_date date not null,
  meet_date date not null,
  timezone text not null,            -- from the creator's browser, e.g. America/Vancouver
  created_at timestamptz default now()
);

create table people (
  id uuid primary key default gen_random_uuid(),  -- private link token
  calendar_id uuid not null references calendars(id) on delete cascade,
  name text not null,
  goal text
);

create table doors (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references calendars(id) on delete cascade,
  day date not null,
  from_person_id uuid not null references people(id),
  to_person_id uuid not null references people(id),
  line text not null,
  photo_path text,                   -- media/photos/<doorId>.jpg
  image_path text,                   -- media/scenes/<doorId>.png (8-bit still)
  video_path text,                   -- media/memories/<doorId>.mp4 (loop + chiptune)
  status text not null default 'rendering'
    check (status in ('rendering', 'ready', 'failed')),
  created_at timestamptz default now(),
  unique (to_person_id, day)
);

create table checkins (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people(id) on delete cascade,
  day date not null,
  note text not null,
  created_at timestamptz default now(),
  unique (person_id, day)
);

alter table calendars enable row level security;
alter table people enable row level security;
alter table doors enable row level security;
alter table checkins enable row level security;
-- No policies: only the server (service key) reads and writes.
```

## Core rules

- **Today** = the current date in `calendars.timezone`:
  `new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())` -> `YYYY-MM-DD`.
- **Days** run from `start_date` to `meet_date`. Doors grow as memories are added: no fixed
  slot per day. Each new door gets the earliest day from today (or `start_date`) to
  `meet_date` with no door for that recipient, so there is at most one door per recipient per day.
- **Unlock rule** for a door addressed to you:
  - `day < today` -> open
  - `day == today` -> open only if you have a check-in for today
  - `day > today` -> locked
- A door only shows art when `status = 'ready'`. If `video_path` is set, the door
  view plays the video (muted autoplay loop, tap for sound); otherwise it shows the still.

## API routes

| Route | Body / params | Does |
| --- | --- | --- |
| `POST /api/calendars` | `{ title, startDate, meetDate, timezone, me: {name, goal}, them: {name, goal} }` | Creates calendar + 2 people. Returns `{ myLink, theirLink }` |
| `GET /api/people/[id]` | | Calendar, both people, my doors (with unlocked flag), today's check-in state |
| `POST /api/doors` | multipart: `personId`, `line`, `photo` | Assigns the next free day (see Core rules), saves photo to `media/photos/<doorId>.jpg`, creates door as `rendering`, returns `{ doorId, day }`. 409 `calendar is full` if no day is left |
| `GET /api/doors/[id]` | | Door status + public image/video URLs. Browser polls every 3 s while rendering |
| `POST /api/checkins` | `{ personId, note }` | Records today's check-in, returns today's door |
| `GET /api/worker/doors` | header `x-worker-secret` | Doors with `status = 'rendering'`: `{ id, line, photoUrl }` |
| `POST /api/worker/doors/[id]/scene` | header `x-worker-secret`, `{ imageUrl?, videoUrl?, failed? }` | Server downloads the URL(s), stores them in `media/`, sets paths, marks `ready` (or `failed`) |

Resize photos in the browser to max 1280 px before upload.

## Pages

- `/` Start: your name, their name, meeting date, what it's for, your goal ->
  creates the calendar -> Share screen with both links (copy buttons).
- `/c/[personId]` Calendar: pixel countdown ("18 DAYS UNTIL OUR WINTER TRIP"),
  goal strip for both people with today's check-in status, door grid.
- Check-in bottom sheet: your goal, one-line input, "Check in and open".
- Add a memory: "Add a memory" tile at the end of the grid -> photo + one line for the
  other person -> "Send this memory?" confirm sheet -> 8-bit painter animation until ready.
  The server picks the day.
- Door view: full-bleed scene or video, the line as caption, who it's from, the date.

## Design

- Cozy 8-bit game look. Night navy `#1B1F3B` background, cream `#F6EFE4` text,
  evergreen `#2E6B4F` locked doors, cranberry `#C8384B` buttons, gold `#F2C14E`
  only for today's door and the countdown.
- Press Start 2P (Google Fonts) for door numbers, countdown and headings only.
  Inter for everything else.
- Tailwind tokens (in `globals.css`): `night`, `cream`, `evergreen`, `cranberry`, `gold`
  colors (`bg-night`, `text-gold`, ...), `font-pixel` and `font-sans` (Inter).
- Square tiles, 2 px borders, hard shadows, no blur or gradients.
  Locked doors: pixel padlock. Today's door: gold pulse. Opened: the scene.
- Images use `image-rendering: pixelated`.
- Door opens with a stepped animation (~400 ms, `steps()` easing).
- Rendering state: small 8-bit painter sprite painting at an easel above a pixel
  progress bar. Build it in CSS/SVG; no external assets needed.

## UI components

Built in `src/components/` from Dishaa's designs. Presentational only: props in, callbacks out,
no fetching, no Supabase imports; the pages in `src/app/` do the fetching and pass props in.
`/design` shows every component in every state with mock data.
If a prop needs to change, update this section in the same commit.

```ts
type DoorState = "locked" | "today" | "open" | "rendering";
type DoorTile = { day: string; dayNumber: number; state: DoorState; imageUrl?: string; fromName?: string };

<Countdown daysLeft={number} title={string} />
<GoalStrip people={{ name: string; goal: string; checkedInToday: boolean }[]} />
// Real doors only, plus one "Add a memory" tile at the end.
<DoorGrid doors={DoorTile[]} onOpenDoor={(day) => void} onAddMemory={() => void} />
<CheckInSheet goal={string} onSubmit={(note) => void} onClose={() => void} submitting?={boolean} error?={string} />
<AddDoorForm onSubmit={({ line, photo }) => void} submitting?={boolean} error?={string} />
<ConfirmSendSheet line={string} photoPreviewUrl={string} onConfirm onCancel submitting?={boolean} error?={string} />
<PainterLoading />
<DoorView imageUrl={string} videoUrl={string | undefined} line={string} fromName={string} day={string} onClose={() => void} />
<ShareLinks myLink={string} theirLink={string} />
```

## Scene worker (Claude agent + Figma Weave MCP)

The free Weave account has no REST API and cannot run published tools from an agent,
but it can run single models through the Figma MCP. Each run asks for one approval.

Weave assets:
- Workflow (for judges): https://app.weavy.ai/flow/XUF2BhsSNM5CowYzJEL2JY
- Tool page (run full pipeline by hand): https://app.weavy.ai/tool/XUF2BhsSNM5CowYzJEL2JY
- Models (use `weave_find_model` to get the exact input contract before running):
  - Nano Banana 2.1 `bebebed5-50c1-4701-98b3-86929db21585` (~7 credits, ~40 s): still
  - MiniMax H3 Max `6386b17f-5e2f-4577-8492-23fad61cfd0c` (~20 credits): 5 s loop, 3:4, 768P
  - Lyria 3 `785e8a51-d0cb-4818-aa4f-cb2d6c0fb29a` (~9 credits): chiptune from the still
  - Merge Audio and Video `612b7096-9fec-47b2-9df5-e75b69d346c0` (~4 credits)

Still prompt template:
> Turn this photo into an 8-bit pixel art scene from a cozy retro video game. Keep the
> people, their pose, clothes and the setting. Crisp large pixels, limited warm palette,
> no text or letters. The memory: {line}

Idle animation prompt:
> Animate this 8-bit pixel art scene as a seamless 5-second loop, like the idle animation
> of a retro game: small movements only, such as water shimmering, hair and clothes
> swaying, clouds drifting, lights twinkling. Keep the pixel art style, palette and
> framing exactly. No camera movement, no text.

Chiptune prompt:
> A short, warm 8-bit chiptune loop that fits this scene: cozy, nostalgic and sweet,
> like the save-room theme of a retro game. Square and triangle waves, gentle tempo,
> no vocals.

Worker loop (run in Claude Code with the Figma connector, at the demo table):
1. `curl -H "x-worker-secret: $WORKER_SECRET" $APP_URL/api/worker/doors`
2. For each door: run Nano Banana 2.1 with the photo URL + prompt template (approve).
3. Poll `weave_get_model_run_output` until COMPLETED.
4. `curl -X POST -H "x-worker-secret: ..." -H "content-type: application/json"
   -d '{"imageUrl":"<output url>"}' $APP_URL/api/worker/doors/<id>/scene`

Visitor doors are still-only: the worker never runs the video step. Demo calendar doors
only: run the full tool (still -> video -> chiptune -> merge) on the Weave tool page by
hand, then post `imageUrl` and `videoUrl` through the same worker route.

## Build order

1. Setup + deploy hello world (above).
2. Vertical slice: bare page with photo + line -> `POST /api/doors` -> page polls ->
   worker renders -> scene appears. No calendar yet. **Target 11:45.**
3. Calendars, people, private links, door grid with unlock rule.
4. Drop in the Magic Patterns screens.
5. **12:40 checkpoint:** must-haves work end to end on the live URL.
6. Check-ins that unlock today's door, door-opening animation, painter animation.
7. 1:25 demo content: seed our calendar (start Dec 1) with pre-made animated doors;
   QR code to the live URL.
8. **1:50 code freeze.** Record video, submit Devpost, set up table.

## Cut list if behind

- Drop check-in lock (show check-ins as text).
- Hardcode one calendar instead of the Start flow.
