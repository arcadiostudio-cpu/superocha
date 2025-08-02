-- Este script garante que todas as políticas de RLS necessárias existam,
-- criando-as apenas se ainda não existirem.

-- Políticas para a tabela 'categories'
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'categories' AND policyname = 'Allow public read access on categories') THEN
    CREATE POLICY "Allow public read access on categories" ON categories FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'categories' AND policyname = 'Allow admin full access on categories') THEN
    CREATE POLICY "Allow admin full access on categories" ON categories FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- Políticas para a tabela 'products'
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'Allow public read access on products') THEN
    CREATE POLICY "Allow public read access on products" ON products FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'Allow admin full access on products') THEN
    CREATE POLICY "Allow admin full access on products" ON products FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- Políticas para a tabela 'orders'
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow public insert on orders') THEN
    CREATE POLICY "Allow public insert on orders" ON orders FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow public read access on orders') THEN
    CREATE POLICY "Allow public read access on orders" ON orders FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'Allow admin full access on orders') THEN
    CREATE POLICY "Allow admin full access on orders" ON orders FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- Políticas para a tabela 'order_items'
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'order_items' AND policyname = 'Allow public insert on order_items') THEN
    CREATE POLICY "Allow public insert on order_items" ON order_items FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'order_items' AND policyname = 'Allow public read access on order_items') THEN
    CREATE POLICY "Allow public read access on order_items" ON order_items FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'order_items' AND policyname = 'Allow admin full access on order_items') THEN
    CREATE POLICY "Allow admin full access on order_items" ON order_items FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- Políticas para a tabela 'system_settings' (esta é a que estava causando o erro)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'system_settings' AND policyname = 'Allow public read access on system_settings') THEN
    CREATE POLICY "Allow public read access on system_settings" ON system_settings FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'system_settings' AND policyname = 'Allow admin full access on system_settings') THEN
    CREATE POLICY "Allow admin full access on system_settings" ON system_settings FOR ALL USING (auth.role() = 'authenticated');
  END IF;
END $$;
