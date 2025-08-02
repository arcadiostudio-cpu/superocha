"use client"

import { useState, useEffect, useRef } from "react"
import { supabase, type Product, type Category, type Order, isSupabaseConfigured } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Package,
  ShoppingCart,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  LogOut,
  Link,
  Settings,
  Clock,
  CreditCard,
  Store,
  Phone,
  List,
  BarChart,
  Tag,
  Sun,
  Moon,
  Download,
  Users,
  Box,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes" // Importar useTheme

interface SystemSettings {
  delivery_time: string
  delivery_fee: string
  min_order_value: string
  payment_methods: string
  store_phone: string
  store_address: string
  allowed_cities_list: string // Novo campo
}

export default function AdminPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [settings, setSettings] = useState<SystemSettings>({
    delivery_time: "30-45",
    delivery_fee: "5.00",
    min_order_value: "20.00",
    payment_methods: "dinheiro,pix,cartao",
    store_phone: "(11) 99999-9999",
    store_address: "Rua das Flores, 123 - Centro",
    allowed_cities_list: "São Paulo,Rio de Janeiro,Belo Horizonte", // Valor padrão
  })
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    totalProducts: 0,
    lowStock: 0,
  })

  const { toast } = useToast()
  const router = useRouter()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const { theme, setTheme } = useTheme() // Hook para tema

  // Estados para formulários
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  // const [useImageUpload, setUseImageUpload] = useState(false) // Removido
  // const [isUploadingImage, setIsUploadingImage] = useState(false) // Removido
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    cost_price: "",
    category_id: "",
    stock_quantity: "",
    image_url: "",
    unit_type: "unidade",
    is_on_offer: false, // Novo campo
  })
  const [categoryForm, setCategoryForm] = useState({
    name: "",
  })

  // Estados para Relatórios
  const [reportType, setReportType] = useState<"daily" | "weekly" | "monthly">("daily")
  const [reportStartDate, setReportStartDate] = useState<string>("")
  const [reportEndDate, setReportEndDate] = useState<string>("")
  const [reportIncludeClients, setReportIncludeClients] = useState(true)
  const [reportIncludeProducts, setReportIncludeProducts] = useState(true)
  const [reportIncludeOrderItems, setReportIncludeOrderItems] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (user) {
      fetchData()
      // Setup Realtime subscription for new orders
      if (isSupabaseConfigured()) {
        const orderChannel = supabase
          .channel("orders_admin_notifications")
          .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => {
            console.log("Novo pedido recebido:", payload.new)
            toast({
              title: "🔔 Novo Pedido Recebido!",
              description: `Pedido #${(payload.new as Order).id?.substring(0, 8)} de ${(payload.new as Order).customer_name}`,
              duration: 9000,
            })
            playNotificationSound()
            fetchOrders() // Refresh orders list
            fetchStats() // Refresh stats
          })
          .subscribe()

        return () => {
          supabase.removeChannel(orderChannel)
        }
      }
    }
  }, [user])

  const playNotificationSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch((e) => console.error("Erro ao tocar som:", e))
    }
  }

  const checkAuth = async () => {
    if (!isSupabaseConfigured()) {
      toast({
        title: "Configuração necessária",
        description: "Configure as variáveis de ambiente do Supabase",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        router.push("/admin/login")
        return
      }
      setUser(session.user)
    } catch (error) {
      console.error("Erro na autenticação:", error)
      router.push("/admin/login")
    } finally {
      setLoading(false)
    }
  }

  const fetchData = async () => {
    await Promise.all([fetchProducts(), fetchCategories(), fetchOrders(), fetchStats(), fetchSettings()])
  }

  const fetchProducts = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const { data: productsData, error: productsError } = await supabase.from("products").select("*").order("name")

      if (productsError) throw productsError

      const { data: categoriesData, error: categoriesError } = await supabase.from("categories").select("*")

      if (categoriesError) throw categoriesError

      const productsWithCategories =
        productsData?.map((product) => ({
          ...product,
          categories: product.category_id ? categoriesData?.find((cat) => cat.id === product.category_id) : null,
        })) || []

      setProducts(productsWithCategories)
    } catch (error) {
      console.error("Erro ao carregar produtos:", error)
    }
  }

  const fetchCategories = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const { data, error } = await supabase.from("categories").select("*").order("name")
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error("Erro ao carregar categorias:", error)
    }
  }

  const fetchOrders = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *
          )
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error)
    }
  }

  const fetchStats = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const today = new Date().toISOString().split("T")[0]

      const { data: todayOrdersData } = await supabase
        .from("orders")
        .select("total_amount")
        .gte("created_at", `${today}T00:00:00`)
        .lt("created_at", `${today}T23:59:59`)

      const todayOrders = todayOrdersData?.length || 0
      const todayRevenue = todayOrdersData?.reduce((sum, order) => sum + order.total_amount, 0) || 0

      const { count: totalProducts } = await supabase.from("products").select("*", { count: "exact", head: true })

      const { count: lowStock } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .lt("stock_quantity", 10)

      setStats({
        todayOrders,
        todayRevenue,
        totalProducts: totalProducts || 0,
        lowStock: lowStock || 0,
      })
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error)
    }
  }

  const fetchSettings = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const { data, error } = await supabase.from("system_settings").select("*")
      if (error) throw error

      const settingsObj: any = {}
      data?.forEach((setting) => {
        settingsObj[setting.setting_key] = setting.setting_value
      })

      setSettings((prev) => ({ ...prev, ...settingsObj }))
    } catch (error) {
      console.error("Erro ao carregar configurações:", error)
    }
  }

  const saveSettings = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const updates = Object.entries(settings).map(([key, value]) => ({
        setting_key: key,
        setting_value: value,
        updated_at: new Date().toISOString(),
      }))

      for (const update of updates) {
        await supabase.from("system_settings").upsert(update, { onConflict: "setting_key" })
      }

      toast({ title: "Configurações salvas com sucesso!" })
      setIsSettingsDialogOpen(false)
    } catch (error) {
      console.error("Erro ao salvar configurações:", error)
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações",
        variant: "destructive",
      })
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  const openProductDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setProductForm({
        name: product.name,
        description: product.description || "",
        price: product.price.toString(),
        cost_price: product.cost_price?.toString() || "",
        category_id: product.category_id || "",
        stock_quantity: product.stock_quantity.toString(),
        image_url: product.image_url || "",
        unit_type: (product as any).unit_type || "unidade",
        is_on_offer: product.is_on_offer || false, // Carrega o estado da oferta
      })
    } else {
      setEditingProduct(null)
      setProductForm({
        name: "",
        description: "",
        price: "",
        cost_price: "",
        category_id: "",
        stock_quantity: "",
        image_url: "",
        unit_type: "unidade",
        is_on_offer: false,
      })
    }
    setIsProductDialogOpen(true)
  }

  const saveProduct = async () => {
    try {
      const productData = {
        name: productForm.name,
        description: productForm.description || null,
        price: Number.parseFloat(productForm.price),
        cost_price: productForm.cost_price ? Number.parseFloat(productForm.cost_price) : null,
        category_id: productForm.category_id || null,
        stock_quantity: Number.parseInt(productForm.stock_quantity) || 0,
        image_url: productForm.image_url || null,
        unit_type: productForm.unit_type,
        is_on_offer: productForm.is_on_offer, // Salva o estado da oferta
        updated_at: new Date().toISOString(),
      }

      if (editingProduct) {
        const { error } = await supabase.from("products").update(productData).eq("id", editingProduct.id)
        if (error) throw error
        toast({ title: "Produto atualizado com sucesso!" })
      } else {
        const { error } = await supabase.from("products").insert(productData)
        if (error) throw error
        toast({ title: "Produto criado com sucesso!" })
      }

      setIsProductDialogOpen(false)
      fetchProducts()
    } catch (error) {
      console.error("Erro ao salvar produto:", error)
      toast({
        title: "Erro",
        description: "Não foi possível salvar o produto",
        variant: "destructive",
      })
    }
  }

  const deleteProduct = async (productId: string) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return

    try {
      const { error } = await supabase.from("products").delete().eq("id", productId)
      if (error) throw error
      toast({ title: "Produto excluído com sucesso!" })
      fetchProducts()
    } catch (error) {
      console.error("Erro ao excluir produto:", error)
      toast({
        title: "Erro",
        description: "Não foi possível excluir o produto",
        variant: "destructive",
      })
    }
  }

  const openCategoryDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setCategoryForm({ name: category.name })
    } else {
      setEditingCategory(null)
      setCategoryForm({ name: "" })
    }
    setIsCategoryDialogOpen(true)
  }

  const saveCategory = async () => {
    try {
      if (editingCategory) {
        const { error } = await supabase.from("categories").update(categoryForm).eq("id", editingCategory.id)
        if (error) throw error
        toast({ title: "Categoria atualizada com sucesso!" })
      } else {
        const { error } = await supabase.from("categories").insert(categoryForm)
        if (error) throw error
        toast({ title: "Categoria criada com sucesso!" })
      }
      setIsCategoryDialogOpen(false)
      fetchCategories()
      fetchProducts() // Refresh products as categories might change
    } catch (error) {
      console.error("Erro ao salvar categoria:", error)
      toast({
        title: "Erro",
        description: "Não foi possível salvar a categoria",
        variant: "destructive",
      })
    }
  }

  const deleteCategory = async (categoryId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta categoria? Produtos associados podem ficar sem categoria."))
      return

    try {
      const { error } = await supabase.from("categories").delete().eq("id", categoryId)
      if (error) throw error
      toast({ title: "Categoria excluída com sucesso!" })
      fetchCategories()
      fetchProducts() // Refresh products as categories might change
    } catch (error) {
      console.error("Erro ao excluir categoria:", error)
      toast({
        title: "Erro",
        description: "Não foi possível excluir a categoria",
        variant: "destructive",
      })
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      if (error) throw error
      toast({ title: "Status do pedido atualizado!" })
      fetchOrders()
    } catch (error) {
      console.error("Erro ao atualizar status:", error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pendente":
        return "bg-yellow-100 text-yellow-800"
      case "em_preparo":
        return "bg-blue-100 text-blue-800"
      case "entregue":
        return "bg-green-100 text-green-800"
      case "cancelado":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pendente":
        return "Pendente"
      case "em_preparo":
        return "Em Preparo"
      case "entregue":
        return "Entregue"
      case "cancelado":
        return "Cancelado"
      default:
        return status
    }
  }

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "dinheiro":
        return "💵 Dinheiro"
      case "pix":
        return "📱 PIX"
      case "cartao":
        return "💳 Cartão"
      default:
        return method
    }
  }

  const generateCSVReport = async () => {
    if (!isSupabaseConfigured()) {
      toast({
        title: "Erro de Configuração",
        description: "Supabase não configurado para gerar relatórios.",
        variant: "destructive",
      })
      return
    }

    let query = supabase.from("orders").select(`
      id,
      customer_name,
      customer_phone,
      street,
      number,
      neighborhood,
      city,
      state,
      zip_code,
      total_amount,
      status,
      payment_method,
      notes,
      created_at,
      order_items (
        product_name,
        quantity,
        product_price,
        subtotal
      )
    `)

    // Filtrar por período
    const today = new Date()
    let startDate: Date | undefined
    let endDate: Date | undefined

    if (reportType === "daily") {
      startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
    } else if (reportType === "weekly") {
      const dayOfWeek = today.getDay() // 0 = Sunday, 1 = Monday, etc.
      startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayOfWeek)
      endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayOfWeek + 7)
    } else if (reportType === "monthly") {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1)
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 1)
    }

    if (reportStartDate) {
      startDate = new Date(reportStartDate)
    }
    if (reportEndDate) {
      endDate = new Date(reportEndDate)
    }

    if (startDate) {
      query = query.gte("created_at", startDate.toISOString())
    }
    if (endDate) {
      query = query.lt("created_at", endDate.toISOString())
    }

    query = query.order("created_at", { ascending: false })

    try {
      const { data: ordersData, error } = await query

      if (error) throw error

      if (!ordersData || ordersData.length === 0) {
        toast({
          title: "Nenhum dado encontrado",
          description: "Não há vendas para o período e filtros selecionados.",
          variant: "default",
        })
        return
      }

      let csvContent = ""
      const headers: string[] = [
        "ID do Pedido",
        "Data do Pedido",
        "Status",
        "Total do Pedido",
        "Método de Pagamento",
        "Observações",
      ]
      if (reportIncludeClients) {
        headers.push("Nome do Cliente", "Telefone do Cliente", "Rua", "Número", "Bairro", "Cidade", "Estado", "CEP")
      }
      if (reportIncludeProducts || reportIncludeOrderItems) {
        headers.push("Itens do Pedido (Nome | Qtd | Preço Unit | Subtotal)")
      }
      csvContent += headers.join(";") + "\n"

      ordersData.forEach((order) => {
        const row: (string | number)[] = [
          order.id?.substring(0, 8) || "",
          new Date(order.created_at).toLocaleString("pt-BR"),
          getStatusLabel(order.status),
          order.total_amount.toFixed(2),
          getPaymentMethodLabel(order.payment_method || "dinheiro"),
          order.notes || "",
        ]

        if (reportIncludeClients) {
          row.push(
            order.customer_name,
            order.customer_phone,
            order.street || "",
            order.number || "",
            order.neighborhood || "",
            order.city || "",
            order.state || "",
            order.zip_code || "",
          )
        }

        if (reportIncludeProducts || reportIncludeOrderItems) {
          const itemsString =
            order.order_items
              ?.map(
                (item) =>
                  `${item.product_name} | ${item.quantity} | R$ ${item.product_price.toFixed(2)} | R$ ${item.subtotal.toFixed(2)}`,
              )
              .join(" / ") || ""
          row.push(itemsString)
        }
        csvContent += row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(";") + "\n"
      })

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.setAttribute("href", url)
      link.setAttribute("download", `relatorio_vendas_${reportType}_${new Date().toISOString().split("T")[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Relatório CSV gerado!",
        description: "O download do arquivo CSV foi iniciado.",
      })
    } catch (error) {
      console.error("Erro ao gerar relatório:", error)
      toast({
        title: "Erro ao gerar relatório",
        description: "Não foi possível gerar o relatório de vendas.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando painel...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50">
      {/* Audio element for notification sound */}
      <audio ref={audioRef} src="/notification.mp3" preload="auto" />

      {/* Header Melhorado */}
      <header className="bg-white shadow-lg border-b-2 border-blue-600">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-red-600 rounded-full flex items-center justify-center">
                <Store className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
                  Painel Administrativo
                </h1>
                <p className="text-gray-600 font-medium">Super Mercado Rocha</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap justify-end">
              {/* Theme Toggle */}
              <Button
                variant="outline"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="border-gray-200 hover:bg-gray-50"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span className="sr-only">Alternar tema</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsSettingsDialogOpen(true)}
                className="border-blue-200 hover:bg-blue-50"
              >
                <Settings className="h-4 w-4 mr-2" />
                Configurações
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="border-red-200 hover:bg-red-50 text-red-600 bg-transparent"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Cards de Estatísticas Melhorados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Pedidos Hoje</CardTitle>
              <ShoppingCart className="h-5 w-5 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.todayOrders}</div>
              <p className="text-xs opacity-80 mt-1">pedidos recebidos</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Faturamento Hoje</CardTitle>
              <TrendingUp className="h-5 w-5 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">R$ {stats.todayRevenue.toFixed(2)}</div>
              <p className="text-xs opacity-80 mt-1">receita do dia</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Total Produtos</CardTitle>
              <Package className="h-5 w-5 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs opacity-80 mt-1">produtos cadastrados</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Estoque Baixo</CardTitle>
              <Package className="h-5 w-5 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.lowStock}</div>
              <p className="text-xs opacity-80 mt-1">produtos em falta</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Melhoradas */}
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white shadow-sm border">
            <TabsTrigger value="products" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Package className="h-4 w-4 mr-2" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Pedidos
            </TabsTrigger>
            <TabsTrigger value="categories" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <List className="h-4 w-4 mr-2" />
              Categorias
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <BarChart className="h-4 w-4 mr-2" />
              Relatórios
            </TabsTrigger>
            <TabsTrigger value="coupons" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Tag className="h-4 w-4 mr-2" />
              Cupons
            </TabsTrigger>
          </TabsList>

          {/* Aba Produtos Melhorada */}
          <TabsContent value="products">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="text-xl">Gestão de Produtos</CardTitle>
                  <Button onClick={() => openProductDialog()} className="bg-white text-blue-600 hover:bg-gray-100">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Produto
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className="hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-200"
                    >
                      <CardHeader className="p-0">
                        <div className="aspect-square relative overflow-hidden rounded-t-lg">
                          <img
                            src={product.image_url || "/placeholder.svg?height=200&width=200&query=produto"}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                          {product.is_on_offer && (
                            <Badge className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 flex items-center gap-1">
                              🔥 Oferta!
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        <h3 className="font-bold mb-2 line-clamp-2 text-gray-800">{product.name}</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Preço:</span>
                            <span className="font-bold text-green-600">
                              R$ {product.price.toFixed(2)}/{(product as any).unit_type || "un"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Estoque:</span>
                            <span
                              className={`font-bold ${product.stock_quantity < 10 ? "text-red-600" : "text-blue-600"}`}
                            >
                              {product.stock_quantity} {(product as any).unit_type || "un"}
                            </span>
                          </div>
                          {product.categories && (
                            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                              {product.categories.name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openProductDialog(product)}
                            className="flex-1 border-blue-200 hover:bg-blue-50"
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteProduct(product.id)}
                            className="border-red-200 hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Pedidos Melhorada */}
          <TabsContent value="orders">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-t-lg">
                <CardTitle className="text-xl">Gestão de Pedidos</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="border-2 hover:border-blue-200 transition-all duration-200">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                          <div className="space-y-1">
                            <h3 className="font-bold text-lg text-gray-800">{order.customer_name}</h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              {order.customer_phone}
                            </div>
                            <p className="text-sm text-gray-600 max-w-md">
                              {order.street}, {order.number} - {order.neighborhood}
                              {order.city && `, ${order.city}`}
                              {order.state && ` - ${order.state}`}
                              {order.zip_code && `, ${order.zip_code}`}
                            </p>
                          </div>
                          <div className="text-right space-y-1">
                            <p className="font-bold text-2xl text-green-600">R$ {order.total_amount.toFixed(2)}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.created_at).toLocaleString("pt-BR")}
                            </p>
                            {(order as any).payment_method && (
                              <div className="text-sm">{getPaymentMethodLabel((order as any).payment_method)}</div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                          <Badge className={`${getStatusColor(order.status)} px-3 py-1`}>
                            {getStatusLabel(order.status)}
                          </Badge>

                          <Select value={order.status} onValueChange={(value) => updateOrderStatus(order.id, value)}>
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pendente">Pendente</SelectItem>
                              <SelectItem value="em_preparo">Em Preparo</SelectItem>
                              <SelectItem value="entregue">Entregue</SelectItem>
                              <SelectItem value="cancelado">Cancelado</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {order.order_items && order.order_items.length > 0 && (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h4 className="font-medium mb-3 text-gray-800">Itens do pedido:</h4>
                            <div className="space-y-2">
                              {order.order_items.map((item) => (
                                <div key={item.id} className="flex justify-between items-center text-sm">
                                  <span className="font-medium">
                                    {item.quantity}x {item.product_name}
                                  </span>
                                  <span className="font-bold text-green-600">R$ {item.subtotal.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {order.notes && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                            <h4 className="font-medium mb-2 text-blue-800">Observações:</h4>
                            <p className="text-sm text-blue-700">{order.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Categorias */}
          <TabsContent value="categories">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="text-xl">Gestão de Categorias</CardTitle>
                  <Button onClick={() => openCategoryDialog()} className="bg-white text-blue-600 hover:bg-gray-100">
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Categoria
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((category) => (
                    <Card key={category.id} className="border-2 hover:border-blue-200 transition-all duration-200">
                      <CardContent className="p-4 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-800">{category.name}</h3>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openCategoryDialog(category)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteCategory(category.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Relatórios */}
          <TabsContent value="reports">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-t-lg">
                <CardTitle className="text-xl">Relatórios de Vendas</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="report-type">Período</Label>
                      <Select value={reportType} onValueChange={(value: typeof reportType) => setReportType(value)}>
                        <SelectTrigger id="report-type">
                          <SelectValue placeholder="Selecione o período" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Diário</SelectItem>
                          <SelectItem value="weekly">Semanal</SelectItem>
                          <SelectItem value="monthly">Mensal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="start-date">Data Inicial (Opcional)</Label>
                      <Input
                        id="start-date"
                        type="date"
                        value={reportStartDate}
                        onChange={(e) => setReportStartDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="end-date">Data Final (Opcional)</Label>
                      <Input
                        id="end-date"
                        type="date"
                        value={reportEndDate}
                        onChange={(e) => setReportEndDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-800">Incluir no Relatório:</h3>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="include-clients"
                        checked={reportIncludeClients}
                        onCheckedChange={setReportIncludeClients}
                      />
                      <Label htmlFor="include-clients" className="flex items-center gap-2">
                        <Users className="h-4 w-4" /> Dados do Cliente
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="include-products"
                        checked={reportIncludeProducts}
                        onCheckedChange={setReportIncludeProducts}
                      />
                      <Label htmlFor="include-products" className="flex items-center gap-2">
                        <Box className="h-4 w-4" /> Detalhes dos Produtos
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="include-order-items"
                        checked={reportIncludeOrderItems}
                        onCheckedChange={setReportIncludeOrderItems}
                      />
                      <Label htmlFor="include-order-items" className="flex items-center gap-2">
                        <List className="h-4 w-4" /> Itens do Pedido
                      </Label>
                    </div>
                  </div>

                  <Button
                    onClick={generateCSVReport}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Gerar Relatório CSV
                  </Button>
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    * Relatórios em PDF exigem uma configuração de servidor mais avançada.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Cupons (Placeholder atualizado) */}
          <TabsContent value="coupons">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-t-lg">
                <CardTitle className="text-xl">Gestão de Cupons de Desconto</CardTitle>
              </CardHeader>
              <CardContent className="p-6 text-center">
                <Tag className="h-20 w-20 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Em breve: Crie e gerencie seus cupons!</h3>
                <p className="text-gray-600 mb-4">
                  Por enquanto, você pode marcar produtos em oferta na aba "Produtos" usando a opção "Produto em
                  Oferta".
                </p>
                <Button variant="outline" className="border-blue-200 hover:bg-blue-50 bg-transparent">
                  Criar Novo Cupom (Demo)
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialog de Produto Melhorado */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl text-blue-600">
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nome do Produto *</Label>
                <Input
                  id="name"
                  value={productForm.name}
                  onChange={(e) => setProductForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Nome do produto"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div>
                <Label htmlFor="unit_type">Unidade de Medida *</Label>
                <Select
                  value={productForm.unit_type}
                  onValueChange={(value) => setProductForm((prev) => ({ ...prev, unit_type: value }))}
                >
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unidade">Unidade</SelectItem>
                    <SelectItem value="kg">Quilograma (kg)</SelectItem>
                    <SelectItem value="litro">Litro</SelectItem>
                    <SelectItem value="grama">Grama</SelectItem>
                    <SelectItem value="metro">Metro</SelectItem>
                    <SelectItem value="pacote">Pacote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={productForm.description}
                onChange={(e) => setProductForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição do produto"
                rows={3}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="price">Preço de Venda *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm((prev) => ({ ...prev, price: e.target.value }))}
                  placeholder="0.00"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div>
                <Label htmlFor="cost_price">Preço de Custo</Label>
                <Input
                  id="cost_price"
                  type="number"
                  step="0.01"
                  value={productForm.cost_price}
                  onChange={(e) => setProductForm((prev) => ({ ...prev, cost_price: e.target.value }))}
                  placeholder="0.00"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div>
                <Label htmlFor="stock">Quantidade em Estoque</Label>
                <Input
                  id="stock"
                  type="number"
                  value={productForm.stock_quantity}
                  onChange={(e) => setProductForm((prev) => ({ ...prev, stock_quantity: e.target.value }))}
                  placeholder="0"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category">Categoria</Label>
              <Select
                value={productForm.category_id}
                onValueChange={(value) => setProductForm((prev) => ({ ...prev, category_id: value }))}
              >
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Campo de URL da Imagem (simplificado) */}
            <div>
              <Label htmlFor="image_url" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                URL da Imagem
              </Label>
              <Input
                id="image_url"
                value={productForm.image_url}
                onChange={(e) => setProductForm((prev) => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://exemplo.com/imagem.jpg"
                className="border-blue-200 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Cole a URL da imagem do produto aqui. Para upload de arquivos, configure o Supabase Storage.
              </p>
            </div>

            {productForm.image_url && (
              <div className="mt-4">
                <Label className="text-sm text-gray-600">Preview:</Label>
                <div className="mt-2 w-32 h-32 border rounded-lg overflow-hidden">
                  <img
                    src={productForm.image_url || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            <Separator />

            {/* Switch para Produto em Oferta */}
            <div className="flex items-center space-x-2">
              <Switch
                id="is_on_offer"
                checked={productForm.is_on_offer}
                onCheckedChange={(checked) => setProductForm((prev) => ({ ...prev, is_on_offer: checked }))}
              />
              <Label htmlFor="is_on_offer" className="flex items-center gap-2">
                🔥 Produto em Oferta
              </Label>
            </div>

            <Button
              onClick={saveProduct}
              className="w-full bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-700 hover:to-red-700 text-white"
            >
              {editingProduct ? "Atualizar Produto" : "Criar Produto"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de Categoria */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-blue-600">
              {editingCategory ? "Editar Categoria" : "Nova Categoria"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category-name">Nome da Categoria *</Label>
              <Input
                id="category-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ name: e.target.value })}
                placeholder="Ex: Frutas e Verduras"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
            <Button
              onClick={saveCategory}
              className="w-full bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-700 hover:to-red-700 text-white"
            >
              {editingCategory ? "Atualizar Categoria" : "Criar Categoria"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de Configurações */}
      <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-blue-600 flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Configurações do Sistema
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="delivery_time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Tempo de Entrega (minutos)
              </Label>
              <Input
                id="delivery_time"
                value={settings.delivery_time}
                onChange={(e) => setSettings((prev) => ({ ...prev, delivery_time: e.target.value }))}
                placeholder="30-45"
              />
            </div>

            <div>
              <Label htmlFor="delivery_fee">Taxa de Entrega (R$)</Label>
              <Input
                id="delivery_fee"
                type="number"
                step="0.01"
                value={settings.delivery_fee}
                onChange={(e) => setSettings((prev) => ({ ...prev, delivery_fee: e.target.value }))}
                placeholder="5.00"
              />
            </div>

            <div>
              <Label htmlFor="min_order_value">Pedido Mínimo (R$)</Label>
              <Input
                id="min_order_value"
                type="number"
                step="0.01"
                value={settings.min_order_value}
                onChange={(e) => setSettings((prev) => ({ ...prev, min_order_value: e.target.value }))}
                placeholder="20.00"
              />
            </div>

            <div>
              <Label htmlFor="payment_methods" className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Métodos de Pagamento
              </Label>
              <Input
                id="payment_methods"
                value={settings.payment_methods}
                onChange={(e) => setSettings((prev) => ({ ...prev, payment_methods: e.target.value }))}
                placeholder="dinheiro,pix,cartao"
              />
              <p className="text-xs text-gray-500 mt-1">Separar por vírgula: dinheiro,pix,cartao</p>
            </div>

            <div>
              <Label htmlFor="store_phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Telefone da Loja
              </Label>
              <Input
                id="store_phone"
                value={settings.store_phone}
                onChange={(e) => setSettings((prev) => ({ ...prev, store_phone: e.target.value }))}
                placeholder="(11) 99999-9999"
              />
            </div>

            <div>
              <Label htmlFor="store_address">Endereço da Loja</Label>
              <Textarea
                id="store_address"
                value={settings.store_address}
                onChange={(e) => setSettings((prev) => ({ ...prev, store_address: e.target.value }))}
                placeholder="Rua das Flores, 123 - Centro"
                rows={2}
              />
            </div>

            <Separator />

            <div>
              <Label htmlFor="allowed_cities_list">Cidades Permitidas (separadas por vírgula)</Label>
              <Input
                id="allowed_cities_list"
                value={settings.allowed_cities_list}
                onChange={(e) => setSettings((prev) => ({ ...prev, allowed_cities_list: e.target.value }))}
                placeholder="São Paulo,Rio de Janeiro"
              />
              <p className="text-xs text-gray-500 mt-1">Lista de cidades onde o delivery está disponível.</p>
            </div>

            <Button
              onClick={saveSettings}
              className="w-full bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-700 hover:to-red-700"
            >
              Salvar Configurações
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
