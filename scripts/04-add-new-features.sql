-- Adicionar novos campos para as melhorias

-- Adicionar campo de unidade de medida aos produtos
ALTER TABLE products ADD COLUMN IF NOT EXISTS unit_type VARCHAR(20) DEFAULT 'unidade' 
CHECK (unit_type IN ('unidade', 'kg', 'litro', 'grama', 'metro', 'pacote'));

-- Criar tabela de configurações do sistema
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir configurações padrão
INSERT INTO system_settings (setting_key, setting_value, description) VALUES 
('delivery_time', '30-45', 'Tempo médio de entrega em minutos'),
('delivery_fee', '5.00', 'Taxa de entrega em reais'),
('min_order_value', '20.00', 'Valor mínimo do pedido'),
('payment_methods', 'dinheiro,pix,cartao', 'Métodos de pagamento aceitos'),
('store_phone', '(11) 99999-9999', 'Telefone da loja'),
('store_address', 'Rua das Flores, 123 - Centro', 'Endereço da loja')
ON CONFLICT (setting_key) DO NOTHING;

-- Adicionar campo de método de pagamento aos pedidos
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) DEFAULT 'dinheiro';

-- Habilitar RLS para configurações
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Políticas para configurações
CREATE POLICY "Allow public read access on system_settings" ON system_settings FOR SELECT USING (true);
CREATE POLICY "Allow admin full access on system_settings" ON system_settings FOR ALL USING (auth.role() = 'authenticated');

-- Atualizar produtos existentes com unidade padrão
UPDATE products SET unit_type = 'kg' WHERE name LIKE '%kg%' OR name LIKE '%Banana%' OR name LIKE '%Frango%';
UPDATE products SET unit_type = 'litro' WHERE name LIKE '%L%' OR name LIKE '%litro%';
UPDATE products SET unit_type = 'unidade' WHERE unit_type IS NULL;
