-- Run once on the live database: any number of check-ins per day (each opens the next door).
alter table checkins drop constraint if exists checkins_person_id_day_key;
