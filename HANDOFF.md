# Until Then: build handoff

Hackathon: northstar (DCTRL, Vancouver), Sat Dec 5 2026.
Code freeze 1:50 pm. Devpost submitted by 2:25 pm. Demo-ready 2:45 pm.
Plan doc: https://claude.ai/artifact/GXZU7kHD1suGvkgHzLXtQF

**This repo is the source of truth.** If the plan doc, chat or memory disagrees with
this file or the code, the repo wins. Record decisions here (or in the code) in the
same commit that makes them.

## What we're building

Until Then is a shared advent calendar for two friends. It counts down to the
day they meet up. Each door holds an 8-bit pixel-art "future memory" one person made
for the other from a photo and one line ("Dancing on the beach again, just us").
Logging a one-line check-in on your own goal opens your next door. A Big Event Box
opens on the day you meet.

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
   (An existing database from before ordered doors: run `supabase/migrate-flexible-doors.sql`,
   then `supabase/migrate-no-daily-limit.sql`.)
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
  meet_date date not null,           -- the Big Event Box opens on this day
  timezone text not null,            -- from the creator's browser, e.g. America/Vancouver
  created_at timestamptz default now()
);

create table people (
  id uuid primary key default gen_random_uuid(),  -- private link token
  calendar_id uuid not null references calendars(id) on delete cascade,
  name text not null,
  goal text                          -- each person sets their own
);

create table doors (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references calendars(id) on delete cascade,
  from_person_id uuid not null references people(id),
  to_person_id uuid not null references people(id),
  line text not null,
  photo_path text,                   -- media/photos/<doorId>.jpg
  image_path text,                   -- media/scenes/<doorId>.png (8-bit still)
  video_path text,                   -- media/memories/<doorId>.mp4 (loop + chiptune)
  status text not null default 'rendering'
    check (status in ('rendering', 'ready', 'failed')),
  created_at timestamptz default now()  -- door order: oldest first
);

create table checkins (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people(id) on delete cascade,
  day date not null,
  note text not null,
  created_at timestamptz default now()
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
- **Doors** are an ordered list per recipient (oldest `created_at` first). They grow as the
  friend adds memories; there is no fixed count and no date on a door.
- **Check-ins** open doors, any number per day (no date limits, so it demos easily). Your
  door N is open once you have N check-ins, so a door needs the previous one opened first. A check-in made before
  the next door exists is kept, and that door opens as soon as it arrives.
- **Next door**: the first unopened door, shown gold.
- A door's line, scene and sender are secret until it is open. It only shows art when
  `status = 'ready'`. If `video_path` is set, the door view plays the video (muted autoplay
  loop, tap for sound); otherwise it shows the still.
- **Big Event Box** sits at the end of the grid with the countdown and opens on `meet_date`:
  a celebration screen with the title, both names and how many doors each opened.
- **Goals**: one per person, set by that person. The creator sets theirs at Start; the
  friend is asked for theirs the first time they open their link.
- Later, if there is time: cheer/nudge your friend, streaks, adjusting the plan.

## API routes

| Route | Body / params | Does |
| --- | --- | --- |
| `POST /api/calendars` | `{ title, meetDate, timezone, me: {name, goal}, them: {name} }` | Creates calendar + 2 people. Returns `{ myLink, theirLink }` |
| `GET /api/people/[id]` | | Calendar (title, daysLeft, bigEventOpen), me, partner, my doors with state (see UI components), doors I sent with status and scene |
| `PATCH /api/people/[id]` | `{ goal }` | Sets this person's own goal |
| `POST /api/doors` | multipart: `personId`, `line`, `photo` | Saves photo to `media/photos/<doorId>.jpg`, creates a door for the friend as `rendering`, returns `{ doorId }` |
| `GET /api/doors/[id]` | | Door status + public image/video URLs. The sender polls every 3 s while rendering |
| `POST /api/checkins` | `{ personId, note }` | Records a check-in, returns `{ openedDoorId }` (null if no door was waiting) |
| `GET /api/worker/doors` | header `x-worker-secret` | Doors with `status = 'rendering'`: `{ id, line, photoUrl }` |
| `POST /api/worker/doors/[id]/scene` | header `x-worker-secret`, `{ imageUrl?, videoUrl?, failed? }` | Server downloads the URL(s), stores them in `media/`, sets paths, marks `ready` (or `failed`) |

Resize photos in the browser to max 1280 px before upload.

## Pages

- `/` Start: your name, their name, the date you meet, what it's for, your goal ->
  creates the calendar -> Share screen with both links (copy buttons).
- `/c/[personId]` Board: pixel countdown ("18 DAYS UNTIL OUR WINTER TRIP"), goal strip for
  both people with today's check-in, door grid, "Add a memory" tile, Big Event Box.
  If you have no goal yet, ask for it first.
- Tap a locked door: check-in sheet with your goal and doors opened so far, one-line note,
  "Check in and open". Opens your next door.
- Tap an open door: door view (scene or video, the line, who it's from, when it was sent).
- Add a memory: photo + one line (a memory or an activity idea) for your friend ->
  "Send this memory?" confirm sheet -> straight back to the board. A banner with a small
  8-bit painter says it is painting; it never blocks the app. When ready the banner says
  "ready · View", which shows the sender their scene.
- Big Event Box: before the meet date shows the countdown; on it, the celebration screen.

## Design

- Cozy 8-bit Christmas game look, for friends (not couples). Moodboard: crimson red
  `#B12426` buttons, forest pine `#1C3E35` locked doors, dark midnight green `#0A241C`
  background, warm cream `#F4EAD7` text and frames, gold `#F2C14E` only for the next door,
  the countdown and the Big Event Box.
- Press Start 2P (Google Fonts) for door numbers, countdown and headings only.
  Inter for everything else.
- Tailwind tokens (in `globals.css`): `midnight`, `cream`, `pine`, `crimson`, `gold`
  colors (`bg-midnight`, `text-gold`, ...), `font-pixel` and `font-sans` (Inter).
- Moodboard pieces (`src/components/`): Dishaa's Magic Patterns door (adapted from `door-open-close-calendar.zip`, no
  framer-motion): each tile layers `public/art/door-closed.jpg` over the lit doorway
  (`door-open.jpg` + `PixelGift` sprite, or the scene once painted); opening wipes the door
  toward its hinge in 6 hard CSS steps (`.door-leaf`). Crimson number plaque, cream "NEXT"
  badge, "UNLOCKED"/line label under each tile, stepped `.px-border`, `.snow-bg` background,
  VT323 (`font-term`) for game text, "Player 1 · name" and a segmented "GIFTS CLAIMED" bar,
  cream taped UI cards (`Card`, `ProgressBar`), pixel icons (`PixelIcons`: padlock, star,
  heart, holly, glowing open door). Countdown is a cream sign with holly. Board shows a
  "Meetup in N days • X/Y doors unlocked" card. Check-in shows "DOOR 0N • LOCKED" and
  "? SECRET GIFT FROM <friend>". A check-in that opens a door plays the unlock animation
  (`UnlockFlash`, 2.2 s): Dishaa's closed door (`public/art/door-closed.jpg`) rattles, then
  swaps to the open door in warm light (`public/art/door-open.jpg`) with "GOAL HIT! • UNLOCKED",
  then the door view opens.
- Hard shadows, no blur or gradients.
  Locked doors: padlock. Next door: gold pulse + twinkling star. Painting: door ajar. Opened: the scene.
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
type DoorState = "locked" | "next" | "open" | "rendering";
// line, imageUrl, videoUrl and fromName are only set once the door is open.
type DoorTile = { id: string; number: number; state: DoorState; line?: string;
                  imageUrl?: string; videoUrl?: string; fromName?: string; sentAt: string };

<Countdown daysLeft={number} title={string} />
<GoalStrip people={{ name: string; goal: string | null; checkedInToday: boolean }[]} />
// Doors, then an "Add a memory" tile, then the Big Event Box.
<DoorGrid doors={DoorTile[]} partnerName={string} bigEvent={{ title: string; daysLeft: number; open: boolean }}
          onOpenDoor={(id) => void} onAddMemory={() => void} onOpenBigEvent={() => void} />
<GoalSheet onSubmit={(goal) => void} submitting?={boolean} error?={string} />
<CheckInSheet goal={string} doorNumber={number} fromName={string} doorsOpened={number} doorsWaiting={number}
              onSubmit={(note) => void} onClose={() => void} submitting?={boolean} error?={string} />
<AddDoorForm partnerName={string} onSubmit={({ line, photo }) => void} onCancel={() => void} />
<ConfirmSendSheet line={string} photoPreviewUrl={string} onConfirm onCancel submitting?={boolean} error?={string} />
<PainterLoading compact?={boolean} />
// Top of the board while my sent memories paint; "ready · View" when the watched one finishes.
<PaintingBanner partnerName={string} painting={number} ready={boolean} onView={() => void} onDismiss={() => void} />
<DoorView imageUrl={string | undefined} videoUrl={string | undefined} line={string} fromName={string}
          sentAt={string} onClose={() => void} />
<BigEventView title={string} open={boolean} daysLeft={number}
              people={{ name: string; doorsOpened: number }[]} onClose={() => void} />
<ShareLinks myLink={string} theirLink={string} />
<StartForm onSubmit={({ myName, theirName, meetDate, title, goal }) => void} submitting?={boolean} error?={string} />
// Countdown + GoalStrip + DoorGrid together, as on the board page.
<Board title daysLeft bigEventOpen me partner doors onOpenDoor onAddMemory onOpenBigEvent />
```

`/design` (live: https://until-then-drkchu.vercel.app/design) shows all 14 numbered states.
Dishaa sends designs and art back per state number.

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

Worker loop. The free Weave plan allows only 2 model runs from an agent and does not run
published tools, so a person runs the workflow in the editor and Claude does the rest:
1. Claude lists waiting doors: `curl -H "x-worker-secret: $WORKER_SECRET" $APP_URL/api/worker/doors`
2. In the editor (https://app.weavy.ai/flow/XUF2BhsSNM5CowYzJEL2JY): set **Photo** and
   **The line**, then run only the **8-bit still** node (~7 credits). Not "Run all".
3. Claude reads the output with `weave_get_workflow` (node `8-bit still`), checks it matches the
   door's photo, and posts it:
   `curl -X POST -H "x-worker-secret: ..." -H "content-type: application/json"
   -d '{"imageUrl":"<output url>"}' $APP_URL/api/worker/doors/<id>/scene`

Visitor doors are still-only. Demo calendar doors only: also run **Animated loop**, **Chiptune**
and **Loop + chiptune** in the editor, then post `imageUrl` and `videoUrl` together.
A paid Weave plan (Starter or above) would let Claude run the models directly with `weave_run_model`.

## Build order

1. Setup + deploy hello world (above).
2. Vertical slice: bare page with photo + line -> `POST /api/doors` -> page polls ->
   worker renders -> scene appears. No calendar yet. **Target 11:45.**
3. Calendars, people, private links, door grid with unlock rule.
4. Drop in the Magic Patterns screens.
5. **12:40 checkpoint:** must-haves work end to end on the live URL.
6. Check-ins that open the next door, door-opening animation, painter animation.
7. 1:25 demo content: seed our calendar (start Dec 1) with pre-made animated doors;
   QR code to the live URL.
8. **1:50 code freeze.** Record video, submit Devpost, set up table.

## Cut list if behind

- Drop check-in lock (all doors open; show check-ins as text).
- Hardcode one calendar instead of the Start flow.
