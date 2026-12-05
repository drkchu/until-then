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
