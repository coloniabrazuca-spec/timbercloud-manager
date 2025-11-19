import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Package } from "lucide-react";

export default function TimberStock() {
  const [stocks, setStocks] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState<{
    timber_type: "pine" | "eucalyptus" | "hardwood" | "other";
    supplier_id: string;
    quantity_m3: string;
    unit_price: string;
    received_date: string;
    notes: string;
  }>({
    timber_type: "pine",
    supplier_id: "",
    quantity_m3: "",
    unit_price: "",
    received_date: new Date().toISOString().split('T')[0],
    notes: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [stockRes, supplierRes] = await Promise.all([
        supabase.from("timber_stock").select("*, suppliers(name)").order("created_at", { ascending: false }),
        supabase.from("suppliers").select("*").order("name")
      ]);

      if (stockRes.data) setStocks(stockRes.data);
      if (supplierRes.data) setSuppliers(supplierRes.data);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSubmit = {
        ...formData,
        quantity_m3: parseFloat(formData.quantity_m3),
        unit_price: formData.unit_price ? parseFloat(formData.unit_price) : null,
        supplier_id: formData.supplier_id || null
      };

      if (editingItem) {
        const { error } = await supabase
          .from("timber_stock")
          .update(dataToSubmit)
          .eq("id", editingItem.id);
        
        if (error) throw error;
        toast({ title: "Estoque atualizado com sucesso!" });
      } else {
        const { error } = await supabase
          .from("timber_stock")
          .insert([dataToSubmit]);
        
        if (error) throw error;
        toast({ title: "Item adicionado ao estoque!" });
      }

      setDialogOpen(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este item?")) return;

    try {
      const { error } = await supabase
        .from("timber_stock")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast({ title: "Item removido com sucesso!" });
      loadData();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir",
        description: error.message
      });
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      timber_type: item.timber_type as "pine" | "eucalyptus" | "hardwood" | "other",
      supplier_id: item.supplier_id || "",
      quantity_m3: item.quantity_m3.toString(),
      unit_price: item.unit_price?.toString() || "",
      received_date: item.received_date,
      notes: item.notes || ""
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      timber_type: "pine",
      supplier_id: "",
      quantity_m3: "",
      unit_price: "",
      received_date: new Date().toISOString().split('T')[0],
      notes: ""
    });
  };

  const getStockBadge = (quantity: number) => {
    if (quantity < 50) return <Badge variant="destructive">Baixo</Badge>;
    if (quantity < 100) return <Badge className="bg-warning">Médio</Badge>;
    return <Badge className="bg-success">Alto</Badge>;
  };

  const timberTypeLabels: Record<string, string> = {
    pine: "Pinus",
    eucalyptus: "Eucalipto",
    hardwood: "Madeira Nobre",
    other: "Outro"
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Estoque de Madeira</h1>
            <p className="text-muted-foreground">Gerencie o estoque de madeira</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Madeira
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Editar Item" : "Adicionar Madeira ao Estoque"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="timber_type">Tipo de Madeira</Label>
                    <Select
                      value={formData.timber_type}
                      onValueChange={(value) => setFormData({...formData, timber_type: value as "pine" | "eucalyptus" | "hardwood" | "other"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pine">Pinus</SelectItem>
                        <SelectItem value="eucalyptus">Eucalipto</SelectItem>
                        <SelectItem value="hardwood">Madeira Nobre</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier_id">Fornecedor</Label>
                    <Select
                      value={formData.supplier_id}
                      onValueChange={(value) => setFormData({...formData, supplier_id: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity_m3">Quantidade (m³)</Label>
                    <Input
                      id="quantity_m3"
                      type="number"
                      step="0.01"
                      value={formData.quantity_m3}
                      onChange={(e) => setFormData({...formData, quantity_m3: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit_price">Preço Unitário (R$)</Label>
                    <Input
                      id="unit_price"
                      type="number"
                      step="0.01"
                      value={formData.unit_price}
                      onChange={(e) => setFormData({...formData, unit_price: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="received_date">Data de Recebimento</Label>
                    <Input
                      id="received_date"
                      type="date"
                      value={formData.received_date}
                      onChange={(e) => setFormData({...formData, received_date: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Observações</Label>
                  <Input
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Adicione observações..."
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Estoque Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                <p className="text-muted-foreground">Carregando...</p>
              </div>
            ) : stocks.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum item no estoque</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>Quantidade</TableHead>
                    <TableHead>Preço Unit.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stocks.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium capitalize">
                        {timberTypeLabels[item.timber_type]}
                      </TableCell>
                      <TableCell>{item.suppliers?.name || "-"}</TableCell>
                      <TableCell>{Number(item.quantity_m3).toFixed(2)} m³</TableCell>
                      <TableCell>
                        {item.unit_price ? `R$ ${Number(item.unit_price).toFixed(2)}` : "-"}
                      </TableCell>
                      <TableCell>{getStockBadge(Number(item.quantity_m3))}</TableCell>
                      <TableCell>{new Date(item.received_date).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
