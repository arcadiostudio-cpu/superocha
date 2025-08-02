# 🚀 Tutorial: Como Subir as Novas Alterações

## 📋 **O que foi melhorado:**

### ✨ **Painel Administrativo:**
- Design mais moderno e profissional
- Upload de imagens ou URL de imagem
- Seleção de unidade de medida (kg, litro, unidade, etc.)
- Configurações do sistema (tempo de entrega, taxa, etc.)
- Cards de estatísticas coloridos
- Interface mais intuitiva

### 🛒 **Loja Online:**
- Design mais atrativo e moderno
- Busca de produtos
- Tempo de entrega visível
- Seleção de forma de pagamento
- Carrinho melhorado com subtotais
- Checkout mais completo
- Footer informativo

### 🗄️ **Banco de Dados:**
- Campo de unidade de medida nos produtos
- Tabela de configurações do sistema
- Campo de método de pagamento nos pedidos

---

## 🔧 **Passo a Passo para Atualizar:**

### **1. Atualizar o Banco de Dados**

1. **Acesse o Supabase** → SQL Editor
2. **Execute o novo script**:

\`\`\`sql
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
\`\`\`

3. **Clique em "Run"** e verifique se apareceu "Success"

### **2. Atualizar o Código no Netlify**

#### **Opção A: Via GitHub (Recomendado)**

1. **Faça as alterações no seu repositório GitHub**:
   - Substitua o conteúdo dos arquivos pelos novos códigos
   - Faça commit das mudanças

2. **O Netlify fará deploy automático**:
   - Vá em "Deploys" no Netlify
   - Aguarde o build terminar
   - Teste o site

#### **Opção B: Upload Manual**

1. **Baixe os arquivos atualizados** do v0
2. **Substitua os arquivos** no seu projeto local
3. **Faça build local**:
   \`\`\`bash
   npm run build
   \`\`\`
4. **Faça upload** da pasta `out` no Netlify

### **3. Verificar se Funcionou**

#### **✅ Painel Admin** (`/admin/login`):
- [ ] Design novo mais bonito
- [ ] Botão "Configurações" no header
- [ ] Cards coloridos de estatísticas
- [ ] Formulário de produto com unidade de medida
- [ ] Opção de upload/URL de imagem
- [ ] Configurações de entrega e pagamento

#### **✅ Loja** (`/`):
- [ ] Design mais moderno
- [ ] Barra de busca funcionando
- [ ] Tempo de entrega no header
- [ ] Produtos com unidade de medida
- [ ] Carrinho com subtotais
- [ ] Checkout com forma de pagamento
- [ ] Footer informativo

#### **✅ Banco de Dados**:
- [ ] Tabela `system_settings` criada
- [ ] Campo `unit_type` nos produtos
- [ ] Campo `payment_method` nos pedidos

### **4. Configurar as Novas Funcionalidades**

1. **Acesse o painel admin**
2. **Clique em "Configurações"**
3. **Configure**:
   - **Tempo de entrega**: Ex: "30-45" (minutos)
   - **Taxa de entrega**: Ex: "5.00" (reais)
   - **Pedido mínimo**: Ex: "20.00" (reais)
   - **Formas de pagamento**: Ex: "dinheiro,pix,cartao"
   - **Telefone**: Seu WhatsApp
   - **Endereço**: Endereço da loja

4. **Edite produtos existentes**:
   - Adicione unidade de medida
   - Atualize imagens
   - Melhore descrições

### **5. Testar Tudo**

#### **Teste como Cliente**:
1. Acesse a loja
2. Busque produtos
3. Adicione ao carrinho
4. Finalize um pedido
5. Selecione forma de pagamento
6. Verifique se recebeu confirmação

#### **Teste como Admin**:
1. Acesse o painel
2. Veja as estatísticas
3. Crie/edite produtos
4. Configure o sistema
5. Gerencie pedidos

---

## 🎯 **Principais Melhorias Visuais:**

### **Antes vs Depois:**

| **Antes** | **Depois** |
|-----------|------------|
| Design simples | Design moderno com gradientes |
| Sem busca | Barra de busca funcional |
| Sem unidades | Kg, litro, unidade, etc. |
| Carrinho básico | Carrinho com subtotais |
| Checkout simples | Checkout completo |
| Sem configurações | Painel de configurações |
| Sem tempo de entrega | Tempo visível |
| Uma forma de pagamento | Múltiplas formas |

---

## 🔧 **Troubleshooting:**

### **Erro no SQL:**
- Execute os scripts um por vez
- Verifique se não há erros de sintaxe

### **Build falhou:**
- Verifique se todos os arquivos foram atualizados
- Limpe o cache do Netlify

### **Configurações não aparecem:**
- Verifique se o script SQL foi executado
- Teste fazer login no admin

### **Design não mudou:**
- Limpe o cache do navegador (Ctrl+F5)
- Verifique se o deploy foi bem-sucedido

---

## 📞 **Suporte:**

Se tiver problemas:
1. Verifique os logs do Netlify
2. Teste localmente com `npm run dev`
3. Confirme que o SQL foi executado
4. Verifique se as variáveis de ambiente estão corretas

**Agora seu Super Mercado Rocha está muito mais profissional! 🎉**
\`\`\`

```plaintext file="public/notification.mp3"
