-- 007: the agents' public names follow the ship naming (ADR-0019). Ids stay the same.
update lab.agents set name = 'Med Bay' where id = 'site-doctor';
update lab.agents set name = 'Recon' where id = 'lead-scout';
