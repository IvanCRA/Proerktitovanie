# Все SQL в одном месте (так проще сдавать)

Q_USER_BY_EMAIL = """
SELECT id, name, surname, email, phone_number, password, birthday_date, created_at
FROM "user"
WHERE email = %s
"""

Q_USER_BY_ID = """
SELECT id, name, surname, email, phone_number, birthday_date, created_at
FROM "user"
WHERE id = %s
"""

Q_CREATE_USER = """
INSERT INTO "user"(name, surname, email, phone_number, password, birthday_date)
VALUES (%s,%s,%s,$4,$5,$6)
RETURNING id, name, surname, email, phone_number, birthday_date, created_at
"""

Q_CREATE_WALLET = """
INSERT INTO wallet(user_id, value, amount)
VALUES (%s, 0, 0)
RETURNING id, user_id, value, amount
"""

Q_LIST_LOTS = """
SELECT
  l.id, l.name, l.description, l.state, l.seller_id, l.created_at, l.updated_at, l.active_till, l.minimum_bet_amount,
  u.name as seller_name, u.surname as seller_surname,
  COALESCE(MAX(b.amount), NULL) as current_bid
FROM lot l
JOIN "user" u ON u.id = l.seller_id
LEFT JOIN bid b ON b.lot_id = l.id
WHERE
  (%s::text IS NULL OR l.state = %s::lot_state)
  AND (%s::text IS NULL OR l.name ILIKE '%' || %s || '%' OR COALESCE(l.description,'') ILIKE '%' || %s || '%')
GROUP BY l.id, u.name, u.surname
ORDER BY
  CASE WHEN %s = 'created_at' THEN l.created_at END DESC,
  CASE WHEN %s = 'active_till' THEN l.active_till END ASC,
  l.created_at DESC
LIMIT $4 OFFSET $5
"""

Q_LOT_BY_ID = """
SELECT
  l.id, l.name, l.description, l.state, l.seller_id, l.created_at, l.updated_at, l.active_till, l.minimum_bet_amount,
  u.name as seller_name, u.surname as seller_surname
FROM lot l
JOIN "user" u ON u.id = l.seller_id
WHERE l.id = %s
"""

Q_CREATE_LOT = """
INSERT INTO lot(name, description, state, seller_id, active_till, minimum_bet_amount)
VALUES (%s,%s,%s::lot_state,$4,$5,$6)
RETURNING id, name, description, state, seller_id, created_at, updated_at, active_till, minimum_bet_amount
"""

Q_UPDATE_LOT = """
UPDATE lot
SET name = %s,
    description = %s,
    state = $4::lot_state,
    active_till = $5,
    minimum_bet_amount = $6,
    updated_at = now()
WHERE id = %s
RETURNING id, name, description, state, seller_id, created_at, updated_at, active_till, minimum_bet_amount
"""

Q_DELETE_LOT = "DELETE FROM lot WHERE id = %s"

Q_LIST_BIDS_FOR_LOT = """
SELECT b.id, b.lot_id, b.bidder_id, b.state, b.created_at, b.amount,
       u.name as bidder_name, u.surname as bidder_surname
FROM bid b
JOIN "user" u ON u.id = b.bidder_id
WHERE b.lot_id = %s
ORDER BY b.created_at DESC
LIMIT %s
"""

Q_MAX_BID_FOR_LOT = "SELECT COALESCE(MAX(amount), 0) AS max_amount FROM bid WHERE lot_id = %s"

Q_CREATE_BID = """
INSERT INTO bid(lot_id, bidder_id, state, amount)
VALUES (%s,%s,%s::bid_state,$4)
RETURNING id, lot_id, bidder_id, state, created_at, amount
"""

Q_TOP_LOTS = """
SELECT l.id, l.name, COALESCE(MAX(b.amount), 0) AS top_bid
FROM lot l
LEFT JOIN bid b ON b.lot_id = l.id
GROUP BY l.id
ORDER BY top_bid DESC
LIMIT %s
"""

Q_AVG_LOT_PRICE = """
SELECT COALESCE(AVG(x.max_bid),0) AS avg_price
FROM (
  SELECT l.id, COALESCE(MAX(b.amount), 0) AS max_bid
  FROM lot l
  LEFT JOIN bid b ON b.lot_id = l.id
  GROUP BY l.id
) x
"""

Q_TOP_SELLERS = """
SELECT u.id, u.name, u.surname, COUNT(l.id) AS lots_count
FROM "user" u
JOIN lot l ON l.seller_id = u.id
GROUP BY u.id
ORDER BY lots_count DESC
LIMIT %s
"""
