-- Adicionar campo is_on_offer à tabela products
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_on_offer BOOLEAN DEFAULT FALSE;

-- Inserir ou atualizar a configuração de cidades permitidas na tabela system_settings
-- Se a chave 'allowed_cities_list' já existir, ela será atualizada.
-- Caso contrário, será inserida com um valor padrão.
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('allowed_cities_list', 'São Paulo,Rio de Janeiro,Belo Horizonte', 'Lista de cidades permitidas para entrega, separadas por vírgula')
ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value;

-- Opcional: Atualizar alguns produtos existentes para estarem em oferta para teste
UPDATE products SET is_on_offer = TRUE WHERE name IN ('Banana Prata', 'Coca-Cola Original');
