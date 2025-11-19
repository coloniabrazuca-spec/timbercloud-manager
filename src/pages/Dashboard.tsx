import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { 
  Package, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  Factory,
  Truck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DashboardStats {
  totalStock: number;
  todayProduction: number;
  monthProduction: number;
  totalSales: number;
  pendingSales: number;
  todayDeliveries: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStock: 0,
    todayProduction: 0,
    monthProduction: 0,
    totalSales: 0,
    pendingSales: 0,
    todayDeliveries: 0
  });
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Total stock
      const { data: stockData } = await supabase
        .from("timber_stock")
        .select("quantity_m3");
      const totalStock = stockData?.reduce((sum, item) => sum + Number(item.quantity_m3), 0) || 0;

      // Today's production
      const today = new Date().toISOString().split('T')[0];
      const { data: todayProd } = await supabase
        .from("production")
        .select("quantity")
        .eq("production_date", today);
      const todayProduction = todayProd?.reduce((sum, item) => sum + item.quantity, 0) || 0;

      // Month production
      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
      const { data: monthProd } = await supabase
        .from("production")
        .select("quantity")
        .gte("production_date", firstDayOfMonth);
      const monthProduction = monthProd?.reduce((sum, item) => sum + item.quantity, 0) || 0;

      // Sales
      const { data: salesData } = await supabase
        .from("sales")
        .select("total_amount, payment_status");
      const totalSales = salesData?.reduce((sum, item) => sum + Number(item.total_amount), 0) || 0;
      const pendingSales = salesData?.filter(item => item.payment_status === 'pending').length || 0;

      // Today's deliveries
      const { data: deliveries } = await supabase
        .from("deliveries")
        .select("id")
        .gte("delivery_date", new Date().toISOString().split('T')[0]);
      const todayDeliveries = deliveries?.length || 0;

      // Low stock items
      const { data: lowStock } = await supabase
        .from("timber_stock")
        .select("*")
        .lt("quantity_m3", 50)
        .order("quantity_m3", { ascending: true })
        .limit(5);

      setStats({
        totalStock,
        todayProduction,
        monthProduction,
        totalSales,
        pendingSales,
        todayDeliveries
      });
      setLowStockItems(lowStock || []);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statCards = [
    {
      title: "Estoque Total",
      value: `${stats.totalStock.toFixed(2)} m³`,
      icon: <Package className="h-5 w-5" />,
      color: "text-blue-500"
    },
    {
      title: "Produção Hoje",
      value: `${stats.todayProduction} paletes`,
      icon: <Factory className="h-5 w-5" />,
      color: "text-green-500"
    },
    {
      title: "Produção do Mês",
      value: `${stats.monthProduction} paletes`,
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-primary"
    },
    {
      title: "Vendas Total",
      value: `R$ ${stats.totalSales.toFixed(2)}`,
      icon: <DollarSign className="h-5 w-5" />,
      color: "text-success"
    },
    {
      title: "Vendas Pendentes",
      value: stats.pendingSales.toString(),
      icon: <AlertTriangle className="h-5 w-5" />,
      color: "text-warning"
    },
    {
      title: "Entregas Hoje",
      value: stats.todayDeliveries.toString(),
      icon: <Truck className="h-5 w-5" />,
      color: "text-info"
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral das operações</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.title}
                </CardTitle>
                <div className={card.color}>{card.icon}</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <Card className="border-warning">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-warning">
                <AlertTriangle className="h-5 w-5" />
                Alerta de Estoque Baixo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lowStockItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-semibold capitalize">{item.timber_type}</p>
                      <p className="text-sm text-muted-foreground">
                        Recebido em: {new Date(item.received_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="destructive">
                      {Number(item.quantity_m3).toFixed(2)} m³
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <button
                onClick={() => window.location.href = "/timber-stock"}
                className="p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-left"
              >
                <Package className="h-6 w-6 text-primary mb-2" />
                <p className="font-semibold">Gerenciar Estoque</p>
              </button>
              <button
                onClick={() => window.location.href = "/deliveries"}
                className="p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-left"
              >
                <Truck className="h-6 w-6 text-primary mb-2" />
                <p className="font-semibold">Novo Recebimento</p>
              </button>
              <button
                onClick={() => window.location.href = "/production"}
                className="p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-left"
              >
                <Factory className="h-6 w-6 text-primary mb-2" />
                <p className="font-semibold">Registrar Produção</p>
              </button>
              <button
                onClick={() => window.location.href = "/sales"}
                className="p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-left"
              >
                <DollarSign className="h-6 w-6 text-primary mb-2" />
                <p className="font-semibold">Nova Venda</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
