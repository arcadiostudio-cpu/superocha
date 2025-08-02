import { createClient } from "@supabase/supabase-js"

// Função para obter as variáveis de ambiente de forma segura
const getSupabaseConfig = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

  return { supabaseUrl, supabaseAnonKey }
}

// Criar cliente Supabase com fallback para evitar erros de build
const createSupabaseClient = () => {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig()

  // Durante o build, usar valores dummy para evitar erros
  if (!supabaseUrl || !supabaseAnonKey) {
    if (typeof window === "undefined") {
      // Server-side durante build - usar valores dummy
      return createClient("https://dummy.supabase.co", "dummy-key")
    }
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export const supabase = createSupabaseClient()

// Função para verificar se o Supabase está configurado
export const isSupabaseConfigured = () => {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig()

  const isConfigured = !!(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== "https://dummy.supabase.co" &&
    supabaseAnonKey !== "dummy-key" &&
    supabaseUrl.includes("supabase.co") &&
    supabaseAnonKey.length > 20
  )

  console.log("🔍 Verificação Supabase:", {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseAnonKey,
    urlValid: supabaseUrl?.includes("supabase.co"),
    keyValid: supabaseAnonKey?.length > 20,
    isConfigured,
  })

  return isConfigured
}

// Tipos para TypeScript
export interface Category {
  id: string
  name: string
  created_at: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  cost_price: number | null
  category_id: string | null
  image_url: string | null
  stock_quantity: number
  active: boolean
  created_at: string
  updated_at: string
  categories?: Category | null
  unit_type?: string
  is_on_offer?: boolean // Novo campo
}

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  customer_address: string | null // Mantido para compatibilidade, mas novos campos serão usados
  street: string | null
  number: string | null
  neighborhood: string | null
  city: string | null
  state: string | null // Pode ser nulo
  zip_code: string | null // Pode ser nulo
  total_amount: number
  status: "pendente" | "em_preparo" | "entregue" | "cancelado"
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
  payment_method?: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  product_price: number
  quantity: number
  subtotal: number
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface SystemSettings {
  id: string
  setting_key: string
  setting_value: string
  description: string | null
  created_at: string
  updated_at: string
  delivery_time: string
  delivery_fee: string
  min_order_value: string
  payment_methods: string
  store_phone: string
  store_address: string
  allowed_cities_list: string // Novo campo
}
