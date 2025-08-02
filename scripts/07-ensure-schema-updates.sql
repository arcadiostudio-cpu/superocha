-- Este script garante que as colunas de endereço estruturado e a coluna de URL de imagem existam.
-- Elas já deveriam ter sido criadas por scripts anteriores, mas este script é idempotente.

-- Adicionar campos de endereço estruturado à tabela de pedidos (se não existirem)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS street VARCHAR(255);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS number VARCHAR(50);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS neighborhood VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS city VARCHAR(100); -- Coluna 'city'
ALTER TABLE orders ADD COLUMN IF NOT EXISTS state VARCHAR(50);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS zip_code VARCHAR(20);

-- Adicionar campo de URL de imagem à tabela de produtos (se não existir)
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Opcional: Verificar se as políticas de RLS para o bucket de imagens estão corretas
-- Estas políticas são para o Supabase Storage, não para o banco de dados SQL diretamente.
-- Você deve configurá-las no painel do Supabase em "Storage" -> "product-images" -> "Policies".

-- Exemplo de política para leitura pública (se ainda não tiver):
-- CREATE POLICY "Allow public read access on product-images"
-- ON storage.objects FOR SELECT
-- USING (bucket_id = 'product-images');

-- Exemplo de política para upload por usuários autenticados (se ainda não tiver):
-- CREATE POLICY "Allow authenticated uploads to product-images"
-- ON storage.objects FOR INSERT
-- WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');
