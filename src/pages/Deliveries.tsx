import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Truck } from "lucide-react";

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState<{
    truck_plate: string;
    driver_name: string;
    supplier_id: string;
    timber_type: "pine" | "eucalyptus" | "hardwood" | "other";
    quantity_m3: string;
    notes: string;
  }>({
    truck_plate: "",
    driver_name: "",
    supplier_id: "",
    timber_type: "pine",
    quantity_m3: "",
    notes: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [delivRes, supplierRes] = await Promise.all([
        supabase.from("deliveries").select("*, suppliers(name)").order("delivery_date", { ascending: false }),
        supabase.from("suppliers").select("*").order("name")
      ]);

      if (delivRes.data) setDeliveries(delivRes.data);
      if (supplierRes.data) setSuppliers(supplierRes.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error: deliveryError } = await supabase.from("deliveries").insert([{
        ...formData,
        quantity_m3: parseFloat(formData.quantity_m3),
        supplier_id: formData.supplier_id || null
      }]);

      if (deliveryError) throw deliveryError;

      // Atualizar estoque automaticamente
      const { error: stockError } = await supabase.from("timber_stock").insert([{
        timber_type: formData.timber_type,
        supplier_id: formData.supplier_id || null,
        quantity_m3: parseFloat(formData.quantity_m3),
        received_date: new Date().toISOString().split('T')[0],
        notes: `Entrega caminhão ${formData.truck_plate}`
      }]);

      if (stockError) throw stockError;

      toast({ title: "Entrega registrada e estoque atualizado!" });
      setDialogOpen(false);
      setFormData({
        truck_plate: "",
        driver_name: "",
        supplier_id: "",
        timber_type: "pine",
        quantity_m3: "",
        notes: ""
      });
      loadData();
    } catch (error: any) {
      toast({ variant: "destructive", title: "Erro", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recebimento de Caminhões</h1>
            <p className="text-muted-foreground">Registre entregas de madeira</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Novo Recebimento</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Registrar Entrega</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Placa do Caminhão</Label>
                    <Input value={formData.truck_plate} onChange={(e) => setFormData({...formData, truck_plate: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Motorista</Label>
                    <Input value={formData.driver_name} onChange={(e) => setFormData({...formData, driver_name: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Fornecedor</Label>
                    <Select value={formData.supplier_id} onValueChange={(value) => setFormData({...formData, supplier_id: value})}>
                      <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                      <SelectContent>
                        {suppliers.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo de Madeira</Label>
                    <Select value={formData.timber_type} onValueChange={(value) => setFormData({...formData, timber_type: value as any})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pine">Pinus</SelectItem>
                        <SelectItem value="eucalyptus">Eucalipto</SelectItem>
                        <SelectItem value="hardwood">Madeira Nobre</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Quantidade (m³)</Label>
                    <Input type="number" step="0.01" value={formData.quantity_m3} onChange={(e) => setFormData({...formData, quantity_m3: e.target.value})} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Observações</Label>
                  <Input value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={loading}>{loading ? "Salvando..." : "Salvar"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" />Entregas Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Placa</TableHead>
                  <TableHead>Motorista</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliveries.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.truck_plate}</TableCell>
                    <TableCell>{d.driver_name}</TableCell>
                    <TableCell>{d.suppliers?.name || "-"}</TableCell>
                    <TableCell className="capitalize">{d.timber_type}</TableCell>
                    <TableCell>{Number(d.quantity_m3).toFixed(2)} m³</TableCell>
                    <TableCell>{new Date(d.delivery_date).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
