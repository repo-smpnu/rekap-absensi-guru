-- Ensure column exists first
alter table teachers add column if not exists subjects text;

-- Clear tables
truncate table schedules cascade;
truncate table teachers cascade;

-- Insert Teachers
insert into teachers (name, keywords, subjects) values
('Aditya Muhamad Tarsidi, S.Pd', array['aditya','aditiya','tarsidi'], 'MTK'),
('Muhammad Firdaus, S.Ag', array['firdaus'], 'Fiqih'),
('Sokhibul Imam, M.H', array['sokhibul','sohibul','shohibul','imam'], 'AUZAN'),
('M. Nur Arrouf, M.H', array['arrouf','arouf','nur arrouf'], 'PAIBP'),
('H. Nanang Agus Mahrus, S.Pd', array['nanang','mahrus'], 'NU'),
('Nurus Sya''bani, S.Pd', array['nurus','syabani','sya''bani'], 'IPA, BK 8'),
('M. Iqbal Sholihin, S.Pd', array['iqbal','sholihin','solihin'], 'PJOK, PPKN'),
('Dila Fadila, S.Pd', array['dila','fadila','fadia','fadilah'], 'IPS, BK 7'),
('Ahmad Asy''ari', array['ahmad','asyari','asy''ari'], 'TIK'),
('Nida Layalin, S.Pd', array['nida','layalin'], 'B. Indo'),
('Neng Izza Azimaturrohmah, S.Pd', array['neng','izza','azimaturrohmah'], 'B. Inggris K7'),
('Titin Rahayu, S.Pd', array['titin','rahayu'], 'B. Inggris'),
('Abdul Muhyi, S.Pd', array['abdul','muhyi'], 'Tahfidz, BK 9'),
('Siti Mulkiyah, S.Ag', array['siti','mulkiyah'], 'Tahfidz 2'),
('Iis Istiqomah', array['iis','istiqomah'], 'B. Jawa');

-- Insert Schedules
-- SENIN
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Senin','VII',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PJOK','1-2',now()),
(gen_random_uuid(),'Senin','VII',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','3',now()),
(gen_random_uuid(),'Senin','VII',(select id from teachers where name = 'H. Nanang Agus Mahrus, S.Pd'),'NU','4',now()),
(gen_random_uuid(),'Senin','VII',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Senin','VIII',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','1-2',now()),
(gen_random_uuid(),'Senin','VIII',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','3-4',now()),
(gen_random_uuid(),'Senin','VIII',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PPKN','5',now()),
(gen_random_uuid(),'Senin','VIII',(select id from teachers where name = 'H. Nanang Agus Mahrus, S.Pd'),'NU','6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Senin','IX',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','1-2',now()),
(gen_random_uuid(),'Senin','IX',(select id from teachers where name = 'H. Nanang Agus Mahrus, S.Pd'),'NU','3',now()),
(gen_random_uuid(),'Senin','IX',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','4-6',now());


-- SELASA
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Selasa','VII',(select id from teachers where name = 'M. Nur Arrouf, M.H'),'PAIBP','1-2',now()),
(gen_random_uuid(),'Selasa','VII',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','3-4',now()),
(gen_random_uuid(),'Selasa','VII',(select id from teachers where name = 'Neng Izza Azimaturrohmah, S.Pd'),'B. Inggris K7','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Selasa','VIII',(select id from teachers where name = 'Abdul Muhyi, S.Pd'),'Tahfidz','1',now()),
(gen_random_uuid(),'Selasa','VIII',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','2',now()),
(gen_random_uuid(),'Selasa','VIII',(select id from teachers where name = 'Dila Fadila, S.Pd'),'IPS','3-4',now()),
(gen_random_uuid(),'Selasa','VIII',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Selasa','IX',(select id from teachers where name = 'Dila Fadila, S.Pd'),'IPS','1-2',now()),
(gen_random_uuid(),'Selasa','IX',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','3',now()),
(gen_random_uuid(),'Selasa','IX',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','4',now()),
(gen_random_uuid(),'Selasa','IX',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','5-6',now());


-- RABU
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Rabu','VII',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','1-2',now()),
(gen_random_uuid(),'Rabu','VII',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','3',now()),
(gen_random_uuid(),'Rabu','VII',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','4-5',now()),
(gen_random_uuid(),'Rabu','VII',(select id from teachers where name = 'Dila Fadila, S.Pd'),'IPS','6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Rabu','VIII',(select id from teachers where name = 'M. Nur Arrouf, M.H'),'PAIBP','1-2',now()),
(gen_random_uuid(),'Rabu','VIII',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','3',now()),
(gen_random_uuid(),'Rabu','VIII',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','4',now()),
(gen_random_uuid(),'Rabu','VIII',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','5',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Rabu','IX',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','1-2',now()),
(gen_random_uuid(),'Rabu','IX',(select id from teachers where name = 'Abdul Muhyi, S.Pd'),'Tahfidz','3',now()),
(gen_random_uuid(),'Rabu','IX',(select id from teachers where name = 'Dila Fadila, S.Pd'),'IPS','4',now()),
(gen_random_uuid(),'Rabu','IX',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','5-6',now());


-- KAMIS
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Kamis','VII',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','1-2',now()),
(gen_random_uuid(),'Kamis','VII',(select id from teachers where name = 'Neng Izza Azimaturrohmah, S.Pd'),'B. Inggris K7','3-4',now()),
(gen_random_uuid(),'Kamis','VII',(select id from teachers where name = 'Siti Mulkiyah, S.Ag'),'Tahfidz 2','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Kamis','VIII',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','1-2',now()),
(gen_random_uuid(),'Kamis','VIII',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','3',now()),
(gen_random_uuid(),'Kamis','VIII',(select id from teachers where name = 'Titin Rahayu, S.Pd'),'B. Inggris','4-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Kamis','IX',(select id from teachers where name = 'M. Nur Arrouf, M.H'),'PAIBP','1-2',now()),
(gen_random_uuid(),'Kamis','IX',(select id from teachers where name = 'Abdul Muhyi, S.Pd'),'BK 9','3',now()),
(gen_random_uuid(),'Kamis','IX',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','4',now()),
(gen_random_uuid(),'Kamis','IX',(select id from teachers where name = 'Abdul Muhyi, S.Pd'),'Tahfidz','5-6',now());


-- SABTU
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Sabtu','VII',(select id from teachers where name = 'Dila Fadila, S.Pd'),'IPS','1-2',now()),
(gen_random_uuid(),'Sabtu','VII',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','3',now()),
(gen_random_uuid(),'Sabtu','VII',(select id from teachers where name = 'Dila Fadila, S.Pd'),'BK 7','4',now()),
(gen_random_uuid(),'Sabtu','VII',(select id from teachers where name = 'Neng Izza Azimaturrohmah, S.Pd'),'B. Inggris K7','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Sabtu','VIII',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','1-2',now()),
(gen_random_uuid(),'Sabtu','VIII',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','4-5',now()),
(gen_random_uuid(),'Sabtu','VIII',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'BK 8','6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Sabtu','IX',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PJOK','1-2',now()),
(gen_random_uuid(),'Sabtu','IX',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','3-4',now()),
(gen_random_uuid(),'Sabtu','IX',(select id from teachers where name = 'Nida Layalin, S.Pd'),'B. Indo','5-6',now());


-- MINGGU
insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Minggu','VII',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','1-2',now()),
(gen_random_uuid(),'Minggu','VII',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PPKN','3',now()),
(gen_random_uuid(),'Minggu','VII',(select id from teachers where name = 'Siti Mulkiyah, S.Ag'),'Tahfidz 2','4',now()),
(gen_random_uuid(),'Minggu','VII',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Minggu','VIII',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PJOK','1-2',now()),
(gen_random_uuid(),'Minggu','VIII',(select id from teachers where name = 'Aditya Muhamad Tarsidi, S.Pd'),'MTK','3',now()),
(gen_random_uuid(),'Minggu','VIII',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','4',now()),
(gen_random_uuid(),'Minggu','VIII',(select id from teachers where name = 'Siti Mulkiyah, S.Ag'),'Tahfidz 2','5-6',now());

insert into schedules (id,day,class,teacher_id,subject,periods,created_at) values
(gen_random_uuid(),'Minggu','IX',(select id from teachers where name = 'Ahmad Asy''ari'),'TIK','1-2',now()),
(gen_random_uuid(),'Minggu','IX',(select id from teachers where name = 'Sokhibul Imam, M.H'),'AUZAN','3',now()),
(gen_random_uuid(),'Minggu','IX',(select id from teachers where name = 'M. Iqbal Sholihin, S.Pd'),'PPKN','4',now()),
(gen_random_uuid(),'Minggu','IX',(select id from teachers where name = 'Nurus Sya''bani, S.Pd'),'IPA','5-6',now());
