"use client"

import { useState, useEffect } from "react"
import { supabase, type Product, type Category, type CartItem, isSupabaseConfigured } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  ShoppingCart,
  Plus,
  Minus,
  MapPin,
  Phone,
  Clock,
  Check,
  Star,
  Truck,
  CreditCard,
  Search,
  Heart,
  Flame,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Label } from "@/components/ui/label"

interface SystemSettings {
  delivery_time: string
  delivery_fee: string
  min_order_value: string
  payment_methods: string
  store_phone: string
  store_address: string
  allowed_cities_list: string // Novo campo
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isOrderConfirmed, setIsOrderConfirmed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [settings, setSettings] = useState<SystemSettings>({
    delivery_time: "30-45",
    delivery_fee: "5.00",
    min_order_value: "20.00",
    payment_methods: "dinheiro,pix,cartao",
    store_phone: "(11) 99999-9999",
    store_address: "Rua das Flores, 123 - Centro",
    allowed_cities_list: "São Paulo,Rio de Janeiro,Belo Horizonte", // Valor padrão
  })
  const { toast } = useToast()

  // Dados do cliente com campos de endereço estruturados
  const [customerData, setCustomerData] = useState({
    name: "",
    phone: "",
    street: "",
    number: "",
    neighborhood: "",
    city: "",
    state: "", // Não é mais obrigatório
    zip_code: "", // Não é mais obrigatório
    notes: "",
    payment_method: "dinheiro",
  })

  useEffect(() => {
    const configured = isSupabaseConfigured()

    if (!configured) {
      // Dados de exemplo melhorados
      const exampleCategories = [
        { id: "1", name: "🍎 Frutas e Verduras", created_at: new Date().toISOString() },
        { id: "2", name: "🥛 Laticínios", created_at: new Date().toISOString() },
        { id: "3", name: "🍞 Padaria", created_at: new Date().toISOString() },
        { id: "4", name: "🥤 Bebidas", created_at: new Date().toISOString() },
        { id: "5", name: "🍗 Carnes e Aves", created_at: new Date().toISOString() },
      ]

      const exampleProducts = [
        {
          id: "1",
          name: "Banana Prata",
          description: "Banana prata fresca e doce, rica em potássio",
          price: 4.99,
          cost_price: 3.5,
          category_id: "1",
          image_url: "/placeholder.svg?height=300&width=300&text=🍌",
          stock_quantity: 50,
          active: true,
          unit_type: "kg",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          categories: { id: "1", name: "🍎 Frutas e Verduras", created_at: new Date().toISOString() },
          is_on_offer: true, // Exemplo de produto em oferta
        },
        {
          id: "2",
          name: "Leite Integral Piracanjuba",
          description: "Leite integral pasteurizado, fonte de cálcio",
          price: 5.49,
          cost_price: 4.2,
          category_id: "2",
          image_url: "/placeholder.svg?height=300&width=300&text=🥛",
          stock_quantity: 30,
          active: true,
          unit_type: "litro",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          categories: { id: "2", name: "🥛 Laticínios", created_at: new Date().toISOString() },
          is_on_offer: false,
        },
        {
          id: "3",
          name: "Pão Francês Artesanal",
          description: "Pão francês fresquinho, assado no dia",
          price: 8.99,
          cost_price: 6.5,
          category_id: "3",
          image_url: "/placeholder.svg?height=300&width=300&text=🍞",
          stock_quantity: 20,
          active: true,
          unit_type: "kg",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          categories: { id: "3", name: "🍞 Padaria", created_at: new Date().toISOString() },
          is_on_offer: false,
        },
        {
          id: "4",
          name: "Coca-Cola Original",
          description: "Refrigerante Coca-Cola gelado, 2 litros",
          price: 7.99,
          cost_price: 5.8,
          category_id: "4",
          image_url: "/placeholder.svg?height=300&width=300&text=🥤",
          stock_quantity: 25,
          active: true,
          unit_type: "unidade",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          categories: { id: "4", name: "🥤 Bebidas", created_at: new Date().toISOString() },
          is_on_offer: true, // Exemplo de produto em oferta
        },
        {
          id: "5",
          name: "Frango Inteiro Congelado",
          description: "Frango inteiro congelado, primeira qualidade",
          price: 12.99,
          cost_price: 9.5,
          category_id: "5",
          image_url: "/placeholder.svg?height=300&width=300&text=🍗",
          stock_quantity: 15,
          active: true,
          unit_type: "kg",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          categories: { id: "5", name: "🍗 Carnes e Aves", created_at: new Date().toISOString() },
          is_on_offer: false,
        },
      ]

      setCategories(exampleCategories)
      setProducts(exampleProducts)
      setLoading(false)
      return
    }

    fetchProducts()
    fetchCategories()
    fetchSettings()
  }, [])

  const fetchProducts = async () => {
    if (!isSupabaseConfigured()) return
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .order("name")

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
      toast({
        title: "Erro",
        description: "Não foi possível carregar os produtos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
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

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category_id === selectedCategory
    const matchesOffers = selectedCategory === "offers" ? product.is_on_offer : true // Filtra por oferta
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesCategory && matchesOffers && matchesSearch
  })

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id)
      if (existingItem) {
        return prev.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...prev, { product, quantity: 1 }]
    })
    toast({
      title: "✅ Produto adicionado!",
      description: `${product.name} foi adicionado ao carrinho`,
    })
  }

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId))
    } else {
      setCart((prev) => prev.map((item) => (item.product.id === productId ? { ...item, quantity: newQuantity } : item)))
    }
  }

  const getTotalItems = () => cart.reduce((sum, item) => sum + item.quantity, 0)
  const getSubtotal = () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const getDeliveryFee = () => Number.parseFloat(settings.delivery_fee)
  const getTotalPrice = () => getSubtotal() + getDeliveryFee()
  const getMinOrderValue = () => Number.parseFloat(settings.min_order_value)

  const getPaymentMethods = () => {
    return settings.payment_methods.split(",").map((method) => method.trim())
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

  const getAllowedCities = () => {
    return settings.allowed_cities_list ? settings.allowed_cities_list.split(",").map((city) => city.trim()) : []
  }

  const submitOrder = async () => {
    if (
      !customerData.name ||
      !customerData.phone ||
      !customerData.street ||
      !customerData.number ||
      !customerData.neighborhood ||
      !customerData.city
    ) {
      toast({
        title: "Dados incompletos",
        description: "Por favor, preencha todos os campos obrigatórios (Nome, Telefone, Rua, Número, Bairro, Cidade)",
        variant: "destructive",
      })
      return
    }

    if (cart.length === 0) {
      toast({
        title: "Carrinho vazio",
        description: "Adicione produtos ao carrinho antes de finalizar",
        variant: "destructive",
      })
      return
    }

    if (getSubtotal() < getMinOrderValue()) {
      toast({
        title: "Valor mínimo não atingido",
        description: `O pedido mínimo é de R$ ${getMinOrderValue().toFixed(2)}`,
        variant: "destructive",
      })
      return
    }

    if (!isSupabaseConfigured()) {
      toast({
        title: "Pedido simulado",
        description: "Configure o Supabase para enviar pedidos reais",
      })
      setCart([])
      setIsCheckoutOpen(false)
      setIsOrderConfirmed(true)
      return
    }

    try {
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_name: customerData.name,
          customer_phone: customerData.phone,
          street: customerData.street,
          number: customerData.number,
          neighborhood: customerData.neighborhood,
          city: customerData.city,
          state: customerData.state || null, // Agora opcional
          zip_code: customerData.zip_code || null, // Agora opcional
          total_amount: getTotalPrice(),
          notes: customerData.notes,
          payment_method: customerData.payment_method,
          status: "pendente",
        })
        .select()
        .single()

      if (orderError) throw orderError

      const orderItems = cart.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        product_price: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      }))

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)
      if (itemsError) throw itemsError

      setCart([])
      setIsCheckoutOpen(false)
      setIsOrderConfirmed(true)

      toast({
        title: "🎉 Pedido realizado!",
        description: "Seu pedido foi enviado com sucesso",
      })
    } catch (error: any) {
      // Adicione ': any' para tipagem do erro
      console.error("Erro ao criar pedido:", error) // Log detalhado no console
      toast({
        title: "Erro ao finalizar pedido",
        description: error.message || "Ocorreu um erro desconhecido. Tente novamente.", // Mostra a mensagem do erro
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Super Mercado Rocha</h2>
          <p className="text-gray-600">Carregando produtos fresquinhos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50">
      {/* Header Melhorado */}
      <header className="bg-white shadow-xl sticky top-0 z-50 border-b-4 border-gradient-to-r from-blue-600 to-red-600">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-red-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-2xl">🛒</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
                  Super Mercado Rocha
                </h1>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-green-600" />
                    <span>Entrega: {settings.delivery_time} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Truck className="h-4 w-4 text-blue-600" />
                    <span>Taxa: R$ {getDeliveryFee().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            <Button
              size="lg"
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg relative"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Carrinho
              {getTotalItems() > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs px-2 py-1 animate-bounce">
                  {getTotalItems()}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Barra de Pesquisa e Filtros */}
      <div className="bg-white border-b shadow-sm sticky top-[120px] z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-blue-200 focus:border-blue-500 w-full"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
                className={`whitespace-nowrap ${selectedCategory === "all" ? "bg-blue-600 hover:bg-blue-700" : "border-blue-200 hover:bg-blue-50"}`}
              >
                Todos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`whitespace-nowrap ${selectedCategory === category.id ? "bg-blue-600 hover:bg-blue-700" : "border-blue-200 hover:bg-blue-50"}`}
                >
                  {category.name}
                </Button>
              ))}
              {/* Nova aba de Ofertas */}
              <Button
                variant={selectedCategory === "offers" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("offers")}
                className={`whitespace-nowrap ${selectedCategory === "offers" ? "bg-orange-500 hover:bg-orange-600 text-white" : "border-orange-200 hover:bg-orange-50"}`}
              >
                <Flame className="h-4 w-4 mr-1" />
                Ofertas
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Produtos */}
      <main className="container mx-auto px-4 py-8">
        {searchTerm && (
          <div className="mb-6">
            <p className="text-gray-600">
              Resultados para "<strong>{searchTerm}</strong>": {filteredProducts.length} produtos encontrados
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-200 bg-white"
            >
              <CardHeader className="p-0">
                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                  <img
                    src={product.image_url || "/placeholder.svg?height=300&width=300&query=produto"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2">
                    <Button size="sm" variant="outline" className="bg-white/90 hover:bg-white border-0 shadow-lg">
                      <Heart className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                  {product.stock_quantity < 10 && (
                    <Badge className="absolute top-2 left-2 bg-red-600 text-white">Últimas unidades!</Badge>
                  )}
                  {product.is_on_offer && (
                    <Badge className="absolute bottom-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 flex items-center gap-1">
                      <Flame className="h-3 w-3" /> Oferta!
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4">
                <CardTitle className="text-base sm:text-lg mb-1 sm:mb-2 line-clamp-2 text-gray-800 group-hover:text-blue-600 transition-colors">
                  {product.name}
                </CardTitle>
                {product.description && (
                  <p className="text-gray-600 text-xs sm:text-sm mb-2 line-clamp-2">{product.description}</p>
                )}
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="text-xl sm:text-2xl font-bold text-green-600">R$ {product.price.toFixed(2)}</span>
                    <span className="text-xs sm:text-sm text-gray-500 ml-1">/{(product as any).unit_type || "un"}</span>
                  </div>
                  {product.categories && (
                    <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                      {product.categories.name}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-2">
                  <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-500 fill-current" />
                  <span>4.8 (127 avaliações)</span>
                </div>
              </CardContent>
              <CardFooter className="p-3 pt-0 sm:p-4 sm:pt-0">
                <Button
                  onClick={() => addToCart(product)}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg text-sm sm:text-base"
                  disabled={product.stock_quantity === 0}
                >
                  {product.stock_quantity === 0 ? (
                    "Esgotado"
                  ) : (
                    <>
                      <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                      Adicionar ao Carrinho
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Nenhum produto encontrado</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? `Não encontramos produtos para "${searchTerm}"`
                : "Nenhum produto encontrado nesta categoria"}
            </p>
            <Button
              onClick={() => {
                setSearchTerm("")
                setSelectedCategory("all")
              }}
              variant="outline"
              className="border-blue-200 hover:bg-blue-50"
            >
              Ver todos os produtos
            </Button>
          </div>
        )}
      </main>

      {/* Modal do Carrinho Melhorado */}
      <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-blue-600">
              <ShoppingCart className="h-6 w-6" />
              Seu Carrinho ({getTotalItems()} {getTotalItems() === 1 ? "item" : "itens"})
            </DialogTitle>
          </DialogHeader>

          {cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Seu carrinho está vazio</h3>
              <p className="text-gray-600 mb-4">Adicione alguns produtos deliciosos!</p>
              <Button onClick={() => setIsCartOpen(false)} className="bg-blue-600 hover:bg-blue-700">
                Continuar Comprando
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <Card key={item.product.id} className="border-2">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.product.image_url || "/placeholder.svg?height=80&width=80&query=produto"}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800 mb-1">{item.product.name}</h4>
                        <p className="text-green-600 font-bold">
                          R$ {item.product.price.toFixed(2)}/{(item.product as any).unit_type || "un"}
                        </p>
                        <p className="text-sm text-gray-600">
                          Subtotal: R$ {(item.product.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>R$ {getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Taxa de entrega:</span>
                  <span>R$ {getDeliveryFee().toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">R$ {getTotalPrice().toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Tempo de entrega: {settings.delivery_time} minutos</span>
                </div>
              </div>

              {getSubtotal() < getMinOrderValue() && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    <strong>Pedido mínimo:</strong> R$ {getMinOrderValue().toFixed(2)}
                    <br />
                    Adicione mais R$ {(getMinOrderValue() - getSubtotal()).toFixed(2)} para finalizar
                  </p>
                </div>
              )}

              <Button
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg"
                onClick={() => {
                  if (getSubtotal() < getMinOrderValue()) {
                    toast({
                      title: "Valor mínimo não atingido",
                      description: `O pedido mínimo é de R$ ${getMinOrderValue().toFixed(2)}`,
                      variant: "destructive",
                    })
                    return
                  }
                  setIsCartOpen(false)
                  setIsCheckoutOpen(true)
                }}
                disabled={getSubtotal() < getMinOrderValue()}
              >
                Finalizar Pedido
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Checkout Melhorado */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl text-blue-600">Finalizar Pedido</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulário */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-sm font-medium">
                  Nome completo *
                </Label>
                <Input
                  id="name"
                  value={customerData.name}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Seu nome completo"
                  className="border-blue-200 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone" className="text-sm font-medium">
                  Telefone/WhatsApp *
                </Label>
                <Input
                  id="phone"
                  value={customerData.phone}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="(00) 00000-0000"
                  className="border-blue-200 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="street" className="text-sm font-medium">
                    Rua *
                  </Label>
                  <Input
                    id="street"
                    value={customerData.street}
                    onChange={(e) => setCustomerData((prev) => ({ ...prev, street: e.target.value }))}
                    placeholder="Ex: Av. Principal"
                    className="border-blue-200 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="number" className="text-sm font-medium">
                    Número *
                  </Label>
                  <Input
                    id="number"
                    value={customerData.number}
                    onChange={(e) => setCustomerData((prev) => ({ ...prev, number: e.target.value }))}
                    placeholder="Ex: 123"
                    className="border-blue-200 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="neighborhood" className="text-sm font-medium">
                  Bairro *
                </Label>
                <Input
                  id="neighborhood"
                  value={customerData.neighborhood}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, neighborhood: e.target.value }))}
                  placeholder="Ex: Centro"
                  className="border-blue-200 focus:border-blue-500"
                  required
                />
              </div>

              {/* Campo de Cidade agora é um Select */}
              <div>
                <Label htmlFor="city" className="text-sm font-medium">
                  Cidade *
                </Label>
                {getAllowedCities().length > 0 ? (
                  <Select
                    value={customerData.city}
                    onValueChange={(value) => setCustomerData((prev) => ({ ...prev, city: value }))}
                  >
                    <SelectTrigger className="border-blue-200 focus:border-blue-500">
                      <SelectValue placeholder="Selecione sua cidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAllowedCities().map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id="city"
                    value={customerData.city}
                    onChange={(e) => setCustomerData((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="Ex: São Paulo"
                    className="border-blue-200 focus:border-blue-500"
                    required
                  />
                )}
                {getAllowedCities().length === 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Nenhuma cidade pré-definida. O administrador pode configurar isso.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="state" className="text-sm font-medium">
                    Estado
                  </Label>
                  <Input
                    id="state"
                    value={customerData.state}
                    onChange={(e) => setCustomerData((prev) => ({ ...prev, state: e.target.value }))}
                    placeholder="Ex: SP"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
                <div>
                  <Label htmlFor="zip_code" className="text-sm font-medium">
                    CEP
                  </Label>
                  <Input
                    id="zip_code"
                    value={customerData.zip_code}
                    onChange={(e) => setCustomerData((prev) => ({ ...prev, zip_code: e.target.value }))}
                    placeholder="Ex: 00000-000"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="payment" className="text-sm font-medium flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Forma de Pagamento *
                </Label>
                <Select
                  value={customerData.payment_method}
                  onValueChange={(value) => setCustomerData((prev) => ({ ...prev, payment_method: value }))}
                >
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getPaymentMethods().map((method) => (
                      <SelectItem key={method} value={method}>
                        {getPaymentMethodLabel(method)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes" className="text-sm font-medium">
                  Observações
                </Label>
                <Textarea
                  id="notes"
                  value={customerData.notes}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Ponto de referência, instruções especiais, troco..."
                  rows={2}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Resumo do Pedido */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold mb-4 text-gray-800">Resumo do Pedido</h4>

              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <div className="flex-1">
                      <span className="font-medium">
                        {item.quantity}x {item.product.name}
                      </span>
                      <div className="text-gray-600">
                        R$ {item.product.price.toFixed(2)}/{(item.product as any).unit_type || "un"}
                      </div>
                    </div>
                    <span className="font-semibold">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxa de entrega:</span>
                  <span>R$ {getDeliveryFee().toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">R$ {getTotalPrice().toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-blue-800">
                  <Clock className="h-4 w-4" />
                  <span>
                    <strong>Tempo de entrega:</strong> {settings.delivery_time} minutos
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-blue-800 mt-1">
                  <Truck className="h-4 w-4" />
                  <span>
                    <strong>Entrega:</strong> {settings.store_address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={submitOrder}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg mt-6"
            disabled={
              !customerData.name ||
              !customerData.phone ||
              !customerData.street ||
              !customerData.number ||
              !customerData.neighborhood ||
              !customerData.city
            }
          >
            <Check className="h-4 w-4 mr-2" />
            Confirmar Pedido - R$ {getTotalPrice().toFixed(2)}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação Melhorado */}
      <Dialog open={isOrderConfirmed} onOpenChange={setIsOrderConfirmed}>
        <DialogContent className="max-w-md text-center">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <Check className="h-10 w-10 text-green-600" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl text-green-600 mb-2">🎉 Pedido Confirmado!</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-gray-600">Seu pedido foi recebido e está sendo preparado com carinho!</p>

            <div className="bg-blue-50 rounded-lg p-4 text-left">
              <h4 className="font-semibold text-blue-800 mb-2">Próximos passos:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>✅ Pedido confirmado</li>
                <li>🔄 Preparando seu pedido</li>
                <li>🚚 Entrega em {settings.delivery_time} minutos</li>
                <li>📞 Entraremos em contato: {settings.store_phone}</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => setIsOrderConfirmed(false)} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Continuar Comprando
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(`https://wa.me/${settings.store_phone.replace(/\D/g, "")}`)}
                className="flex-1 border-green-200 hover:bg-green-50"
              >
                WhatsApp
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer Melhorado */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-red-600 rounded-full flex items-center justify-center">
                  <span className="text-xl">🛒</span>
                </div>
                <h3 className="text-xl font-bold">Super Mercado Rocha</h3>
              </div>
              <p className="text-gray-300 text-sm">
                Produtos frescos e de qualidade, entregues na sua casa com rapidez e carinho.
              </p>
            </div>

            <div className="text-center">
              <h4 className="font-semibold mb-4 text-blue-400">Informações</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-center gap-2">
                  <MapPin className="h-4 w-4 text-red-400" />
                  <span>{settings.store_address}</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Phone className="h-4 w-4 text-red-400" />
                  <span>{settings.store_phone}</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="h-4 w-4 text-red-400" />
                  <span>Seg-Dom: 7h às 22h</span>
                </div>
              </div>
            </div>

            <div className="text-center md:text-right">
              <h4 className="font-semibold mb-4 text-blue-400">Entrega</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <p>
                  <strong>Tempo:</strong> {settings.delivery_time} minutos
                </p>
                <p>
                  <strong>Taxa:</strong> R$ {getDeliveryFee().toFixed(2)}
                </p>
                <p>
                  <strong>Pedido mínimo:</strong> R$ {getMinOrderValue().toFixed(2)}
                </p>
                <div className="flex justify-center md:justify-end gap-2 mt-4">
                  {getPaymentMethods().map((method) => (
                    <Badge key={method} variant="secondary" className="text-xs">
                      {getPaymentMethodLabel(method)}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-8 bg-gray-700" />

          <div className="text-center">
            <p className="text-gray-400 text-sm">© 2024 Super Mercado Rocha. Todos os direitos reservados.</p>
            <p className="text-gray-500 text-xs mt-2">Desenvolvido com ❤️ para levar qualidade até você</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
