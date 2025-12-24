create table public.prepay_bonus_schedule (
  id uuid primary key default gen_random_uuid(),

  plan_type text not null check (plan_type in ('silver', 'gold')),
  weekly_amount integer not null,       -- 20,30,40,50...100
  week_number integer not null check (week_number between 1 and 52),

  remaining_bonus_value numeric(10,2) not null,

  created_at timestamptz default now(),

  unique (plan_type, weekly_amount, week_number)
);

insert into public.prepay_bonus_schedule
(plan_type, weekly_amount, week_number, remaining_bonus_value)
values
-- SILVER – CAD 20
('silver',20,1,200),('silver',20,2,196.15),('silver',20,3,192.31),
('silver',20,4,188.46),('silver',20,5,184.62),('silver',20,6,180.77),
('silver',20,7,176.92),('silver',20,8,173.08),('silver',20,9,169.23),
('silver',20,10,165.38),('silver',20,11,161.54),('silver',20,12,157.69),
('silver',20,13,153.85),('silver',20,14,150),('silver',20,15,146.15),
('silver',20,16,142.31),('silver',20,17,138.46),('silver',20,18,134.62),
('silver',20,19,130.77),('silver',20,20,126.92),('silver',20,21,123.08),
('silver',20,22,119.23),('silver',20,23,115.38),('silver',20,24,111.54),
('silver',20,25,107.69),('silver',20,26,103.85),('silver',20,27,100),
('silver',20,28,96.15),('silver',20,29,92.31),('silver',20,30,88.46),
('silver',20,31,84.62),('silver',20,32,80.77),('silver',20,33,76.92),
('silver',20,34,73.08),('silver',20,35,69.23),('silver',20,36,65.38),
('silver',20,37,61.54),('silver',20,38,57.69),('silver',20,39,53.85),
('silver',20,40,50),('silver',20,41,46.15),('silver',20,42,42.31),
('silver',20,43,38.46),('silver',20,44,34.62),('silver',20,45,30.77),
('silver',20,46,26.92),('silver',20,47,23.08),('silver',20,48,19.23),
('silver',20,49,15.38),('silver',20,50,11.54),('silver',20,51,7.69),
('silver',20,52,3.85);


insert into public.prepay_bonus_schedule
(plan_type, weekly_amount, week_number, remaining_bonus_value)
values
-- GOLD – CAD 50
('gold',50,1,600),('gold',50,2,588.46),('gold',50,3,576.92),
('gold',50,4,565.38),('gold',50,5,553.85),('gold',50,6,542.31),
('gold',50,7,530.77),('gold',50,8,519.23),('gold',50,9,507.69),
('gold',50,10,496.15),('gold',50,11,484.62),('gold',50,12,473.08),
('gold',50,13,461.54),('gold',50,14,450),('gold',50,15,438.46),
('gold',50,16,426.92),('gold',50,17,415.38),('gold',50,18,403.85),
('gold',50,19,392.31),('gold',50,20,380.77),('gold',50,21,369.23),
('gold',50,22,357.69),('gold',50,23,346.15),('gold',50,24,334.62),
('gold',50,25,323.08),('gold',50,26,311.54),('gold',50,27,300),
('gold',50,28,288.46),('gold',50,29,276.92),('gold',50,30,265.38),
('gold',50,31,253.85),('gold',50,32,242.31),('gold',50,33,230.77),
('gold',50,34,219.23),('gold',50,35,207.69),('gold',50,36,196.15),
('gold',50,37,184.62),('gold',50,38,173.08),('gold',50,39,161.54),
('gold',50,40,150),('gold',50,41,138.46),('gold',50,42,126.92),
('gold',50,43,115.38),('gold',50,44,103.85),('gold',50,45,92.31),
('gold',50,46,80.77),('gold',50,47,69.23),('gold',50,48,57.69),
('gold',50,49,46.15),('gold',50,50,34.62),('gold',50,51,23.08),
('gold',50,52,11.54);
