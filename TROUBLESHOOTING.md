# 🔧 Resolução de Problemas - Tela Branca

## 🎯 Problema: Tela Branca no Netlify

### ✅ **Solução Rápida**

1. **Abra o Console do Navegador** (F12)
2. **Vá na aba Console**
3. **Procure por erros em vermelho**

### 🔍 **Diagnósticos Comuns**

#### **Caso 1: Erro de Variáveis de Ambiente**
\`\`\`
Error: supabaseUrl is required
\`\`\`

**Solução:**
1. Vá no Netlify → Site settings → Environment variables
2. Adicione:
   - `NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-key`
3. Faça novo deploy

#### **Caso 2: Erro de JavaScript**
\`\`\`
Uncaught SyntaxError: Unexpected token
\`\`\`

**Solução:**
1. Limpe o cache do navegador (Ctrl+F5)
2. Tente em aba anônima
3. Verifique se o build foi bem-sucedido

#### **Caso 3: Erro 404**
\`\`\`
Failed to load resource: 404
\`\`\`

**Solução:**
1. Verifique se o `netlify.toml` está correto
2. Confirme que o diretório de publicação é `out`
3. Refaça o deploy

### 🚀 **Teste Rápido**

Para testar se está funcionando, adicione estas variáveis temporárias no Netlify:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-key-for-testing-purposes-only
\`\`\`

Isso deve fazer o site carregar com produtos de exemplo.

### 📱 **Verificação Mobile**

1. Abra no celular
2. Se funcionar no desktop mas não no mobile, pode ser cache
3. Limpe o cache do navegador mobile

### 🔧 **Debug Avançado**

Se ainda não funcionar:

1. **Vá nos logs do Netlify**:
   - Site dashboard → Deploys → [último deploy] → Deploy log

2. **Procure por erros**:
   - Build errors
   - Missing files
   - Environment variables

3. **Teste local**:
   \`\`\`bash
   npm run build
   npm run start
   \`\`\`

### 📞 **Ainda com Problemas?**

1. **Compartilhe a URL** do seu site Netlify
2. **Copie os erros** do console (F12)
3. **Verifique os logs** de deploy no Netlify

O site deve funcionar mesmo sem Supabase configurado!
