-- Run once on the live database to move from day-based doors to ordered doors.
alter table doors drop constraint if exists doors_to_person_id_day_key;
alter table doors drop column if exists day;
alter table calendars drop column if exists start_date;
