-- =========================
-- USERS
-- =========================
INSERT INTO "user"(id, name, surname, email, password)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Иван', 'Иванов', 'ivan@test.ru', 'hash'),
  ('22222222-2222-2222-2222-222222222222', 'Пётр', 'Петров', 'petr@test.ru', 'hash'),
  ('33333333-3333-3333-3333-333333333333', 'Сергей', 'Сидоров', 'sergey@test.ru', 'hash'),
  ('44444444-4444-4444-4444-444444444444', 'Алексей', 'Кузнецов', 'alex@test.ru', 'hash'),
  ('55555555-5555-5555-5555-555555555555', 'Дмитрий', 'Смирнов', 'dmitry@test.ru', 'hash')
ON CONFLICT (email) DO UPDATE SET
  id = EXCLUDED.id,
  name = EXCLUDED.name,
  surname = EXCLUDED.surname,
  password = EXCLUDED.password;

-- =========================
-- WALLETS
-- =========================
INSERT INTO wallet(user_id, value, amount)
VALUES
  ('11111111-1111-1111-1111-111111111111', 300000, 300000),
  ('22222222-2222-2222-2222-222222222222', 250000, 250000),
  ('33333333-3333-3333-3333-333333333333', 400000, 400000),
  ('44444444-4444-4444-4444-444444444444', 180000, 180000),
  ('55555555-5555-5555-5555-555555555555', 500000, 500000)
ON CONFLICT (user_id) DO UPDATE SET
  value = EXCLUDED.value,
  amount = EXCLUDED.amount;

-- =========================
-- LOTS (crashed cars)
-- =========================
INSERT INTO lot(id, name, description, state, seller_id, minimum_bet_amount)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Toyota Camry 2017 (после ДТП)',
   'Удар в переднюю часть, подушки безопасности сработали.', 'ACTIVE',
   '11111111-1111-1111-1111-111111111111', 180000),

  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'BMW 3 Series 2015 (битая)',
   'Заднее столкновение, двигатель заводится.', 'ACTIVE',
   '22222222-2222-2222-2222-222222222222', 220000),

  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Lada Vesta 2019 (тотал)',
   'Сильное боковое повреждение. На запчасти.', 'ACTIVE',
   '33333333-3333-3333-3333-333333333333', 90000),

  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Audi A4 2016 (битая)',
   'Повреждение левой стороны, документы в порядке.', 'ACTIVE',
   '44444444-4444-4444-4444-444444444444', 210000),

  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Mercedes C200 2014 (ДТП)',
   'Лобовое столкновение, кузов под замену.', 'ACTIVE',
   '55555555-5555-5555-5555-555555555555', 230000),

  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'Hyundai Solaris 2018 (битая)',
   'Переднее крыло, капот, радиатор.', 'ACTIVE',
   '11111111-1111-1111-1111-111111111111', 120000),

  ('99999999-9999-9999-9999-999999999999', 'Kia Rio 2020 (тотал)',
   'Серьёзные повреждения после переворота.', 'ACTIVE',
   '22222222-2222-2222-2222-222222222222', 100000),

  ('88888888-8888-8888-8888-888888888888', 'Volkswagen Passat 2016 (битая)',
   'Задний удар, электроника жива.', 'DRAFT',
   '33333333-3333-3333-3333-333333333333', 190000)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  state = EXCLUDED.state,
  seller_id = EXCLUDED.seller_id,
  minimum_bet_amount = EXCLUDED.minimum_bet_amount;

-- =========================
-- BIDS
-- =========================
INSERT INTO bid(lot_id, bidder_id, amount)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 185000),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 190000),

  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 225000),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '55555555-5555-5555-5555-555555555555', 235000),

  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 95000),

  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 215000),

  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '11111111-1111-1111-1111-111111111111', 240000),

  ('ffffffff-ffff-ffff-ffff-ffffffffffff', '22222222-2222-2222-2222-222222222222', 130000),

  ('99999999-9999-9999-9999-999999999999', '55555555-5555-5555-5555-555555555555', 115000);
