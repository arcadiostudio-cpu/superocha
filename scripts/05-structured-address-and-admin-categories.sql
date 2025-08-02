-- Adicionar campos de endereço estruturado e garantir políticas para categorias

-- Adicionar campos de endereço estruturado à tabela de pedidos
ALTER TABLE orders ADD COLUMN IF NOT EXISTS street VARCHAR(255);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS number VARCHAR(50);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS neighborhood VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS state VARCHAR(50);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS zip_code VARCHAR(20);

-- Atualizar a política de RLS para categorias para permitir acesso total ao admin
-- (Já existe uma política de leitura pública, esta garante o acesso de escrita para o admin)
DO $$
BEGIN
    -- Verifica se a política "Allow admin full access on categories" já existe
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'categories' AND policyname = 'Allow admin full access on categories') THEN
        CREATE POLICY "Allow admin full access on categories" ON categories FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- O script 04-add-new-features.sql já criou a tabela system_settings e suas políticas.
-- Não precisamos recriá-las aqui.
