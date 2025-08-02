-- Tornar os campos 'state' e 'zip_code' opcionais na tabela 'orders'

ALTER TABLE orders ALTER COLUMN state DROP NOT NULL;
ALTER TABLE orders ALTER COLUMN zip_code DROP NOT NULL;

-- Opcional: Se você quiser remover os dados existentes desses campos para pedidos antigos que não os preencheram
-- UPDATE orders SET state = NULL WHERE state = '';
-- UPDATE orders SET zip_code = NULL WHERE zip_code = '';
