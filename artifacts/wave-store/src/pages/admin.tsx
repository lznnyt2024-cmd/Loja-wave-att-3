import {
  useListProducts, useListOrders, useGetStoreSummary,
  useCreateProduct, useUpdateProduct, useDeleteProduct, useUpdateOrder,
  useListCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
  useListCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon,
  useListPromotions, useCreatePromotion, useUpdatePromotion, useDeletePromotion,
  useGetSettings, useUpdateSettings,
  getListProductsQueryKey, getListOrdersQueryKey, getGetStoreSummaryQueryKey,
  getListCategoriesQueryKey, getListCouponsQueryKey,
  getListPromotionsQueryKey, getGetSettingsQueryKey,
} from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard, Package, ShoppingCart, Plus, Edit2, Trash2,
  CheckCircle2, XCircle, Loader2, RefreshCw,
  TrendingUp, CreditCard, Clock, Tag, FolderOpen, Percent, Settings2, Image,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

type Tab = "dashboard" | "products" | "categories" | "orders" | "coupons" | "promotions" | "settings";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard",  label: "Visão Geral",  icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "products",   label: "Produtos",     icon: <Package className="w-4 h-4" /> },
    { id: "categories", label: "Categorias",   icon: <FolderOpen className="w-4 h-4" /> },
    { id: "orders",     label: "Pedidos",      icon: <ShoppingCart className="w-4 h-4" /> },
    { id: "coupons",    label: "Cupons",       icon: <Tag className="w-4 h-4" /> },
    { id: "promotions", label: "Promoções",    icon: <Percent className="w-4 h-4" /> },
    { id: "settings",   label: "Configurações",icon: <Settings2 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-144px)] flex flex-col md:flex-row bg-background" translate="no">
      <aside className="w-full md:w-60 border-b md:border-b-0 md:border-r border-border bg-card/50 p-5 flex flex-col gap-1.5">
        <div className="font-display font-bold text-sm uppercase tracking-widest mb-6 text-muted-foreground px-2">
          Painel Admin
        </div>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              activeTab === t.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-x-auto">
        {activeTab === "dashboard"  && <DashboardTab />}
        {activeTab === "products"   && <ProductsTab />}
        {activeTab === "categories" && <CategoriesTab />}
        {activeTab === "orders"     && <OrdersTab />}
        {activeTab === "coupons"    && <CouponsTab />}
        {activeTab === "promotions" && <PromotionsTab />}
        {activeTab === "settings"   && <SettingsTab />}
      </main>
    </div>
  );
}

/* ─────────────────────────────── Dashboard ─────────────────────────────── */
function DashboardTab() {
  const { data: summary, isLoading } = useGetStoreSummary();
  const queryClient = useQueryClient();

  if (isLoading) return <Spinner />;
  if (!summary) return <div>Erro ao carregar resumo</div>;

  const stats = [
    { label: "Produtos ativos",  value: summary.productsCount,    icon: <Package className="w-5 h-5" />,     color: "text-blue-400" },
    { label: "Total de pedidos", value: summary.ordersCount,       icon: <ShoppingCart className="w-5 h-5" />, color: "text-purple-400" },
    { label: "Pedidos pagos",    value: summary.paidOrdersCount,   icon: <CheckCircle2 className="w-5 h-5" />,color: "text-green-400" },
    { label: "Pendentes",        value: summary.pendingOrdersCount,icon: <Clock className="w-5 h-5" />,        color: "text-yellow-400" },
    { label: "Receita total",    value: formatPrice(summary.revenuePaidCents), icon: <CreditCard className="w-5 h-5" />, color: "text-primary" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Visão geral da loja</p>
        </div>
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => queryClient.invalidateQueries({ queryKey: getGetStoreSummaryQueryKey() })}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-5">
            <div className={`mb-3 ${s.color}`}>{s.icon}</div>
            <div className="font-mono font-black text-2xl text-foreground">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────── Products ──────────────────────────────── */
function ProductsTab() {
  const { data: products, isLoading } = useListProducts(
    { includeInactive: true },
    { query: { queryKey: getListProductsQueryKey({ includeInactive: true }) } },
  );
  const { data: categories } = useListCategories(
    { includeInactive: true },
    { query: { queryKey: getListCategoriesQueryKey({ includeInactive: true }) } },
  );
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", description: "", category: "", priceCents: "", imageUrl: "", active: true });

  function openCreate() {
    setEditing(null);
    setForm({ name: "", description: "", category: categories?.[0]?.slug ?? "", priceCents: "", imageUrl: "", active: true });
    setDialogOpen(true);
  }
  function openEdit(p: any) {
    setEditing(p);
    setForm({ name: p.name, description: p.description, category: p.category, priceCents: String(p.priceCents), imageUrl: p.imageUrl ?? "", active: p.active });
    setDialogOpen(true);
  }
  function handleSave() {
    const data = { name: form.name, description: form.description, category: form.category, priceCents: parseInt(form.priceCents, 10), imageUrl: form.imageUrl || null, active: form.active };
    const cb = {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() }); setDialogOpen(false); toast({ title: editing ? "Produto atualizado" : "Produto criado" }); },
      onError: () => toast({ variant: "destructive", title: "Erro ao salvar produto" }),
    };
    if (editing) updateProduct.mutate({ id: editing.id, data }, cb);
    else createProduct.mutate({ data }, cb);
  }

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Produtos</h2>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" /> Novo produto</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Editar Produto" : "Novo Produto"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <label className="text-sm text-muted-foreground">Nome</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary/50 mt-1" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Descrição</label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-secondary/50 mt-1 resize-none" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Categoria</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full mt-1 h-10 rounded-md bg-secondary/50 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                  {categories?.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Preço (centavos)</label>
                <Input type="number" value={form.priceCents} onChange={(e) => setForm({ ...form, priceCents: e.target.value })} className="bg-secondary/50 mt-1" placeholder="Ex: 4990" />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">URL da imagem</label>
              <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="bg-secondary/50 mt-1" placeholder="https://..." />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary" />
              Produto ativo
            </label>
            <Button className="w-full mt-2" onClick={handleSave} disabled={createProduct.isPending || updateProduct.isPending}>
              {(createProduct.isPending || updateProduct.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/30">
            <tr>{["Produto", "Categoria", "Preço", "Status", ""].map((h) => <th key={h} className="px-5 py-3 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {products?.map((p) => (
              <tr key={p.id} className="hover:bg-secondary/20 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                    <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground line-clamp-1">{p.description}</div></div>
                  </div>
                </td>
                <td className="px-5 py-3"><span className="font-mono text-xs bg-secondary px-2 py-0.5 rounded">{p.category}</span></td>
                <td className="px-5 py-3 font-mono font-bold">{formatPrice(p.priceCents)}</td>
                <td className="px-5 py-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.active ? "bg-green-500/10 text-green-400" : "bg-secondary text-muted-foreground"}`}>{p.active ? "Ativo" : "Inativo"}</span></td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(p)}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if (confirm("Excluir produto?")) deleteProduct.mutate({ id: p.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() }) }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Categories ─────────────────────────────── */
function CategoriesTab() {
  const { data: categories, isLoading } = useListCategories({ includeInactive: true }, { query: { queryKey: getListCategoriesQueryKey({ includeInactive: true }) } });
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", slug: "", sortOrder: "0", active: true });

  function openCreate() { setEditing(null); setForm({ name: "", slug: "", sortOrder: String((categories?.length ?? 0) * 10), active: true }); setDialogOpen(true); }
  function openEdit(c: any) { setEditing(c); setForm({ name: c.name, slug: c.slug, sortOrder: String(c.sortOrder), active: c.active }); setDialogOpen(true); }
  function autoSlug(name: string) { return name.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_").replace(/[^A-Z0-9_]/g, ""); }

  function handleSave() {
    const data = { name: form.name, slug: form.slug, sortOrder: parseInt(form.sortOrder, 10), active: form.active };
    const cb = {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() }); setDialogOpen(false); toast({ title: editing ? "Categoria atualizada" : "Categoria criada" }); },
      onError: () => toast({ variant: "destructive", title: "Erro ao salvar categoria" }),
    };
    if (editing) updateCategory.mutate({ id: editing.id, data }, cb);
    else createCategory.mutate({ data }, cb);
  }

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Categorias</h2>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" /> Nova categoria</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Editar Categoria" : "Nova Categoria"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <label className="text-sm text-muted-foreground">Nome exibido</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : autoSlug(e.target.value) })} className="bg-secondary/50 mt-1" placeholder="Ex: Veículos" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Slug (identificador único)</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toUpperCase().replace(/\s/g, "_") })} className="bg-secondary/50 mt-1 font-mono" placeholder="VEICULO" />
              <p className="text-xs text-muted-foreground mt-1">Somente letras maiúsculas, números e _ (sem espaços).</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Ordem de exibição</label>
              <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="bg-secondary/50 mt-1" />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary" />
              Categoria ativa
            </label>
            <Button className="w-full mt-2" onClick={handleSave} disabled={createCategory.isPending || updateCategory.isPending}>
              {(createCategory.isPending || updateCategory.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/30">
            <tr>{["Nome", "Slug", "Ordem", "Status", ""].map((h) => <th key={h} className="px-5 py-3 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {categories?.map((c) => (
              <tr key={c.id} className="hover:bg-secondary/20 transition-colors">
                <td className="px-5 py-3 font-medium">{c.name}</td>
                <td className="px-5 py-3"><span className="font-mono text-xs bg-secondary px-2 py-0.5 rounded">{c.slug}</span></td>
                <td className="px-5 py-3 font-mono text-muted-foreground">{c.sortOrder}</td>
                <td className="px-5 py-3">
                  <button onClick={() => updateCategory.mutate({ id: c.id, data: { active: !c.active } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() }) })} className={`text-xs font-bold px-2 py-0.5 rounded-full transition-colors cursor-pointer ${c.active ? "bg-green-500/10 text-green-400 hover:bg-green-500/20" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>
                    {c.active ? "Ativa" : "Inativa"}
                  </button>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if (confirm(`Excluir a categoria "${c.name}"?`)) deleteCategory.mutate({ id: c.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() }), onError: () => toast({ variant: "destructive", title: "Erro ao excluir" }) }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {categories?.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-muted-foreground text-sm">Nenhuma categoria criada.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Orders ────────────────────────────────── */
function getStatusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    PENDING:   { label: "Pendente",  cls: "bg-yellow-500/10 text-yellow-400" },
    PAID:      { label: "Pago",      cls: "bg-green-500/10 text-green-400" },
    DELIVERED: { label: "Entregue",  cls: "bg-blue-500/10 text-blue-400" },
    CANCELLED: { label: "Cancelado", cls: "bg-destructive/10 text-destructive" },
    EXPIRED:   { label: "Expirado",  cls: "bg-secondary text-muted-foreground" },
  };
  const s = map[status] ?? { label: status, cls: "bg-secondary text-muted-foreground" };
  return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>;
}

function OrdersTab() {
  const { data: orders, isLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey() } });
  const updateOrder = useUpdateOrder();
  const queryClient = useQueryClient();

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Pedidos</h2>
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() })}><RefreshCw className="w-4 h-4" /></Button>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/30">
            <tr>{["#", "Cliente", "Produto", "Discord / ID", "Status", "Total", ""].map((h) => <th key={h} className="px-4 py-3 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {orders?.map((o) => (
              <tr key={o.id} className="hover:bg-secondary/20 transition-colors">
                <td className="px-4 py-3"><div className="font-mono font-bold text-xs">#{o.id}</div><div className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</div></td>
                <td className="px-4 py-3"><div className="font-medium">{o.customerName}</div>{o.customerEmail && <div className="text-xs text-muted-foreground">{o.customerEmail}</div>}</td>
                <td className="px-4 py-3 max-w-[160px]"><div className="truncate font-medium">{o.productName}</div><div className="text-xs text-muted-foreground font-mono">{o.quantity}x</div></td>
                <td className="px-4 py-3">{o.discordUsername && <div className="text-xs font-mono bg-secondary/50 px-1.5 py-0.5 rounded mb-1 w-fit">{o.discordUsername}</div>}{o.cityId && <div className="text-xs text-muted-foreground">ID: {o.cityId}</div>}</td>
                <td className="px-4 py-3">{getStatusBadge(o.status)}</td>
                <td className="px-4 py-3 font-mono font-bold text-primary">{formatPrice(o.totalCents)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    {o.status === "PAID" && <Button size="sm" variant="outline" className="h-7 border-green-500 text-green-500 hover:bg-green-500 hover:text-white text-xs px-2" onClick={() => updateOrder.mutate({ id: o.id, data: { status: "DELIVERED" } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() }) })}><CheckCircle2 className="w-3 h-3 mr-1" /> Entregar</Button>}
                    {(o.status === "PENDING" || o.status === "PAID") && <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => { if (confirm("Cancelar pedido?")) updateOrder.mutate({ id: o.id, data: { status: "CANCELLED" } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() }) }); }}><XCircle className="w-3.5 h-3.5" /></Button>}
                  </div>
                </td>
              </tr>
            ))}
            {orders?.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-muted-foreground text-sm">Nenhum pedido encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Coupons ───────────────────────────────── */
const BLANK_COUPON_FORM = {
  name: "", code: "",
  discountType: "PERCENT" as "PERCENT" | "FIXED",
  discountValue: "",
  targetType: "ALL" as "ALL" | "CATEGORIES" | "PRODUCTS",
  targetSlugs: "",
  usageType: "INDIVIDUAL_AND_CART" as "INDIVIDUAL_ONLY" | "INDIVIDUAL_AND_CART",
  maxUses: "0",
  maxPerUser: "0",
  active: true,
  expiresAt: "",
};

function CouponsTab() {
  const { data: coupons, isLoading } = useListCoupons({ query: { queryKey: getListCouponsQueryKey() } });
  const { data: categories } = useListCategories({}, { query: { queryKey: getListCategoriesQueryKey() } });
  const { data: products } = useListProducts({}, { query: { queryKey: getListProductsQueryKey() } });
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(BLANK_COUPON_FORM);

  function openCreate() { setEditing(null); setForm(BLANK_COUPON_FORM); setDialogOpen(true); }

  function openEdit(c: any) {
    setEditing(c);
    setForm({
      name: c.name ?? "",
      code: c.code,
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      targetType: c.targetType ?? "ALL",
      targetSlugs: (c.targetSlugs ?? []).join(", "),
      usageType: c.usageType ?? "INDIVIDUAL_AND_CART",
      maxUses: String(c.maxUses),
      maxPerUser: String(c.maxPerUser ?? 0),
      active: c.active,
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 16) : "",
    });
    setDialogOpen(true);
  }

  function buildData() {
    const slugs = form.targetType !== "ALL" && form.targetSlugs
      ? form.targetSlugs.split(",").map((s) => s.trim()).filter(Boolean)
      : null;
    return {
      name: form.name.trim() || null,
      code: form.code.toUpperCase(),
      discountType: form.discountType,
      discountValue: parseInt(form.discountValue, 10),
      targetType: form.targetType,
      targetSlugs: slugs,
      usageType: form.usageType,
      maxUses: parseInt(form.maxUses, 10) || 0,
      maxPerUser: parseInt(form.maxPerUser, 10) || 0,
      active: form.active,
      expiresAt: form.expiresAt ? new Date(form.expiresAt) : null,
    };
  }

  function handleSave() {
    const data = buildData();
    const errDesc = "Verifique se o código já não está em uso.";
    const cb = {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCouponsQueryKey() });
        setDialogOpen(false);
        toast({ title: editing ? "Cupom atualizado!" : "Cupom criado!" });
      },
      onError: () => toast({ variant: "destructive", title: editing ? "Erro ao atualizar cupom" : "Erro ao criar cupom", description: errDesc }),
    };
    if (editing) updateCoupon.mutate({ id: editing.id, data }, cb);
    else createCoupon.mutate({ data }, cb);
  }

  const isSaving = createCoupon.isPending || updateCoupon.isPending;

  const selectCls = "w-full mt-1 h-10 rounded-xl bg-secondary/50 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50";

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Cupons</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure descontos por código para seus clientes.</p>
        </div>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" /> Novo cupom</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Editar Cupom" : "Novo Cupom"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2 max-h-[72vh] overflow-y-auto pr-1">

            {/* Name + Code */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Nome do cupom</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary/50 mt-1" placeholder="Ex: Black Friday" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Código</label>
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="bg-secondary/50 mt-1 font-mono tracking-widest" placeholder="WAVE70" />
              </div>
            </div>

            {/* Discount type + value */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Tipo de desconto</label>
                <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as any })} className={selectCls}>
                  <option value="PERCENT">Porcentagem (%)</option>
                  <option value="FIXED">Valor fixo (R$)</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">
                  {form.discountType === "PERCENT" ? "Desconto (%)" : "Desconto (centavos)"}
                </label>
                <Input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="bg-secondary/50 mt-1" placeholder={form.discountType === "PERCENT" ? "Ex: 70" : "Ex: 5000"} />
                {form.discountType === "FIXED" && (
                  <p className="text-xs text-muted-foreground mt-0.5">100 centavos = R$ 1,00</p>
                )}
              </div>
            </div>

            {/* Scope */}
            <div>
              <label className="text-sm text-muted-foreground">Aplicação</label>
              <select value={form.targetType} onChange={(e) => setForm({ ...form, targetType: e.target.value as any, targetSlugs: "" })} className={selectCls}>
                <option value="ALL">Todos os produtos</option>
                <option value="CATEGORIES">Categorias específicas</option>
                <option value="PRODUCTS">Produtos específicos</option>
              </select>
            </div>
            {form.targetType === "CATEGORIES" && (
              <div>
                <label className="text-sm text-muted-foreground">Categorias (slugs separados por vírgula)</label>
                <Input value={form.targetSlugs} onChange={(e) => setForm({ ...form, targetSlugs: e.target.value })} className="bg-secondary/50 mt-1 font-mono" placeholder="VEICULO, VIP" />
                {categories && categories.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">Disponíveis: {categories.map((c) => c.slug).join(", ")}</p>
                )}
              </div>
            )}
            {form.targetType === "PRODUCTS" && (
              <div>
                <label className="text-sm text-muted-foreground">IDs dos produtos (separados por vírgula)</label>
                <Input value={form.targetSlugs} onChange={(e) => setForm({ ...form, targetSlugs: e.target.value })} className="bg-secondary/50 mt-1 font-mono" placeholder="1, 2, 5" />
                {products && products.length > 0 && (
                  <div className="mt-2 max-h-28 overflow-y-auto border border-border rounded-xl p-2 space-y-1">
                    {products.map((p) => {
                      const checked = form.targetSlugs.split(",").map((s) => s.trim()).includes(String(p.id));
                      return (
                        <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer hover:text-foreground text-muted-foreground">
                          <input
                            type="checkbox"
                            className="accent-primary"
                            checked={checked}
                            onChange={(e) => {
                              const ids = form.targetSlugs.split(",").map((s) => s.trim()).filter(Boolean);
                              const id = String(p.id);
                              const next = e.target.checked ? [...ids, id] : ids.filter((i) => i !== id);
                              setForm({ ...form, targetSlugs: next.join(", ") });
                            }}
                          />
                          [{p.id}] {p.name}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Usage type */}
            <div>
              <label className="text-sm text-muted-foreground">Forma de utilização</label>
              <select value={form.usageType} onChange={(e) => setForm({ ...form, usageType: e.target.value as any })} className={selectCls}>
                <option value="INDIVIDUAL_AND_CART">Compras individuais e carrinho</option>
                <option value="INDIVIDUAL_ONLY">Somente compras individuais</option>
              </select>
            </div>

            {/* Limits */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Máx. total de usos (0 = ilimitado)</label>
                <Input type="number" min="0" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} className="bg-secondary/50 mt-1" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Máx. por usuário (0 = ilimitado)</label>
                <Input type="number" min="0" value={form.maxPerUser} onChange={(e) => setForm({ ...form, maxPerUser: e.target.value })} className="bg-secondary/50 mt-1" />
              </div>
            </div>

            {/* Expiry */}
            <div>
              <label className="text-sm text-muted-foreground">Data de expiração (opcional)</label>
              <Input type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="bg-secondary/50 mt-1" />
            </div>

            {/* Active */}
            <label className="flex items-center gap-3 text-sm cursor-pointer py-1">
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
              <span>{form.active ? "Cupom ativo" : "Cupom inativo"}</span>
            </label>

            <Button className="w-full mt-2" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : (editing ? "Salvar alterações" : "Criar cupom")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/30">
            <tr>
              {["Nome / Código", "Desconto", "Aplicação", "Utilização", "Usos", "Expira em", "Ativo", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {coupons?.map((c) => (
              <tr key={c.id} className="hover:bg-secondary/20 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium">{(c as any).name || "—"}</div>
                  <div className="font-mono text-xs text-muted-foreground tracking-wider">{c.code}</div>
                </td>
                <td className="px-4 py-3 font-bold text-primary">
                  {c.discountType === "PERCENT" ? `${c.discountValue}% OFF` : `- ${formatPrice(c.discountValue)}`}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {(c as any).targetType === "ALL" && "Todos"}
                  {(c as any).targetType === "CATEGORIES" && `Cat: ${((c as any).targetSlugs ?? []).join(", ") || "—"}`}
                  {(c as any).targetType === "PRODUCTS" && `Prod: ${((c as any).targetSlugs ?? []).join(", ") || "—"}`}
                  {!(c as any).targetType && "Todos"}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {(c as any).usageType === "INDIVIDUAL_ONLY" ? "Individual" : "Individual + Carrinho"}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {c.currentUses}{c.maxUses > 0 ? ` / ${c.maxUses}` : " / ∞"}
                  {(c as any).maxPerUser > 0 && <span className="block text-[10px]">{(c as any).maxPerUser}/user</span>}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                  {c.expiresAt ? formatDate(c.expiresAt) : "—"}
                </td>
                <td className="px-4 py-3">
                  <Switch
                    checked={c.active}
                    onCheckedChange={() => updateCoupon.mutate({ id: c.id, data: { active: !c.active } }, {
                      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCouponsQueryKey() }),
                    })}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(c)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        if (confirm(`Excluir o cupom "${c.code}"?`))
                          deleteCoupon.mutate({ id: c.id }, {
                            onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCouponsQueryKey() }),
                            onError: () => toast({ variant: "destructive", title: "Erro ao excluir cupom" }),
                          });
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons?.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-10 text-center text-muted-foreground text-sm">Nenhum cupom criado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Promotions ─────────────────────────────── */
function PromotionsTab() {
  const { data: promotions, isLoading } = useListPromotions({ query: { queryKey: getListPromotionsQueryKey() } });
  const { data: categories } = useListCategories({}, { query: { queryKey: getListCategoriesQueryKey() } });
  const { data: products } = useListProducts({}, { query: { queryKey: getListProductsQueryKey() } });
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();
  const deletePromotion = useDeletePromotion();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const blankForm = {
    name: "", discountType: "PERCENT" as "PERCENT" | "FIXED", discountValue: "",
    targetType: "ALL" as "ALL" | "CATEGORIES" | "PRODUCTS",
    targetSlugs: "", active: true, startsAt: "", endsAt: "",
  };
  const [form, setForm] = useState(blankForm);

  function openCreate() { setEditing(null); setForm(blankForm); setDialogOpen(true); }
  function openEdit(p: any) {
    setEditing(p);
    setForm({
      name: p.name, discountType: p.discountType, discountValue: String(p.discountValue),
      targetType: p.targetType, targetSlugs: (p.targetSlugs ?? []).join(", "),
      active: p.active,
      startsAt: p.startsAt ? new Date(p.startsAt).toISOString().slice(0, 16) : "",
      endsAt: p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "",
    });
    setDialogOpen(true);
  }

  function buildPayload() {
    const slugs = form.targetSlugs ? form.targetSlugs.split(",").map((s) => s.trim()).filter(Boolean) : null;
    return {
      name: form.name, discountType: form.discountType, discountValue: parseInt(form.discountValue, 10),
      targetType: form.targetType, targetSlugs: slugs,
      active: form.active,
      startsAt: form.startsAt ? new Date(form.startsAt) : null,
      endsAt: form.endsAt ? new Date(form.endsAt) : null,
    };
  }

  function handleSave() {
    const data = buildPayload();
    const cb = {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListPromotionsQueryKey() }); setDialogOpen(false); toast({ title: editing ? "Promoção atualizada" : "Promoção criada" }); },
      onError: () => toast({ variant: "destructive", title: "Erro ao salvar promoção" }),
    };
    if (editing) updatePromotion.mutate({ id: editing.id, data }, cb);
    else createPromotion.mutate({ data }, cb);
  }

  function handleToggle(promo: any) {
    updatePromotion.mutate({ id: promo.id, data: { active: !promo.active } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListPromotionsQueryKey() }),
    });
  }

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Promoções</h2>
          <p className="text-sm text-muted-foreground mt-1">Promoções ativas mostram o badge de desconto nos produtos.</p>
        </div>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" /> Nova promoção</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Editar Promoção" : "Nova Promoção"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2 max-h-[70vh] overflow-y-auto pr-1">
            <div>
              <label className="text-sm text-muted-foreground">Nome da promoção</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary/50 mt-1" placeholder="Ex: Black Friday" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Tipo de desconto</label>
                <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as any })} className="w-full mt-1 h-10 rounded-md bg-secondary/50 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="PERCENT">Porcentagem (%)</option>
                  <option value="FIXED">Valor fixo (centavos)</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">{form.discountType === "PERCENT" ? "Desconto (%)" : "Desconto (centavos)"}</label>
                <Input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="bg-secondary/50 mt-1" placeholder={form.discountType === "PERCENT" ? "Ex: 20" : "Ex: 5000"} />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Aplicar em</label>
              <select value={form.targetType} onChange={(e) => setForm({ ...form, targetType: e.target.value as any, targetSlugs: "" })} className="w-full mt-1 h-10 rounded-md bg-secondary/50 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="ALL">Todos os produtos</option>
                <option value="CATEGORIES">Categorias específicas</option>
                <option value="PRODUCTS">Produtos específicos</option>
              </select>
            </div>
            {form.targetType === "CATEGORIES" && (
              <div>
                <label className="text-sm text-muted-foreground">Categorias (slugs separados por vírgula)</label>
                <Input value={form.targetSlugs} onChange={(e) => setForm({ ...form, targetSlugs: e.target.value })} className="bg-secondary/50 mt-1 font-mono" placeholder="VEICULO, VIP" />
                {categories && categories.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">Disponíveis: {categories.map((c) => c.slug).join(", ")}</p>
                )}
              </div>
            )}
            {form.targetType === "PRODUCTS" && (
              <div>
                <label className="text-sm text-muted-foreground">IDs dos produtos separados por vírgula</label>
                <Input value={form.targetSlugs} onChange={(e) => setForm({ ...form, targetSlugs: e.target.value })} className="bg-secondary/50 mt-1 font-mono" placeholder="1, 2, 5" />
                {products && products.length > 0 && (
                  <div className="mt-2 max-h-28 overflow-y-auto border border-border rounded-lg p-2 space-y-1">
                    {products.map((p) => (
                      <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer hover:text-foreground text-muted-foreground">
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={form.targetSlugs.split(",").map((s) => s.trim()).includes(String(p.id))}
                          onChange={(e) => {
                            const ids = form.targetSlugs.split(",").map((s) => s.trim()).filter(Boolean);
                            const id = String(p.id);
                            const next = e.target.checked ? [...ids, id] : ids.filter((i) => i !== id);
                            setForm({ ...form, targetSlugs: next.join(", ") });
                          }}
                        />
                        [{p.id}] {p.name}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm text-muted-foreground">Início (opcional)</label><Input type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className="bg-secondary/50 mt-1" /></div>
              <div><label className="text-sm text-muted-foreground">Encerramento (opcional)</label><Input type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className="bg-secondary/50 mt-1" /></div>
            </div>
            <label className="flex items-center gap-3 text-sm cursor-pointer py-1">
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
              <span>{form.active ? "Ativa" : "Inativa"}</span>
            </label>
            <Button className="w-full mt-2" onClick={handleSave} disabled={createPromotion.isPending || updatePromotion.isPending}>
              {(createPromotion.isPending || updatePromotion.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="border-b border-border bg-secondary/30">
            <tr>{["Nome", "Desconto", "Aplica em", "Período", "Ativa", ""].map((h) => <th key={h} className="px-5 py-3 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {promotions?.map((p) => (
              <tr key={p.id} className="hover:bg-secondary/20 transition-colors">
                <td className="px-5 py-3 font-medium">{p.name}</td>
                <td className="px-5 py-3 font-bold text-primary">{p.discountType === "PERCENT" ? `${p.discountValue}% OFF` : `- ${formatPrice(p.discountValue)}`}</td>
                <td className="px-5 py-3 text-xs text-muted-foreground">
                  {p.targetType === "ALL" && "Todos"}
                  {p.targetType === "CATEGORIES" && `Categorias: ${(p.targetSlugs ?? []).join(", ")}`}
                  {p.targetType === "PRODUCTS" && `Produtos: ${(p.targetSlugs ?? []).join(", ")}`}
                </td>
                <td className="px-5 py-3 text-xs text-muted-foreground">
                  {!p.startsAt && !p.endsAt ? "Sempre" : `${p.startsAt ? formatDate(p.startsAt) : "—"} → ${p.endsAt ? formatDate(p.endsAt) : "∞"}`}
                </td>
                <td className="px-5 py-3">
                  <Switch checked={p.active} onCheckedChange={() => handleToggle(p)} />
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(p)}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if (confirm(`Excluir "${p.name}"?`)) deletePromotion.mutate({ id: p.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListPromotionsQueryKey() }) }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {promotions?.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground text-sm">Nenhuma promoção criada.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Settings ───────────────────────────────── */
function SettingsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: settings, isLoading } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const updateSettings = useUpdateSettings();

  const [logoUrl, setLogoUrl] = useState("");
  const [bannerText, setBannerText] = useState("");
  const [initialized, setInitialized] = useState(false);

  if (!initialized && settings !== undefined) {
    setLogoUrl(settings.logoUrl ?? "");
    setBannerText(settings.bannerText ?? "");
    setInitialized(true);
  }

  function handleSave() {
    updateSettings.mutate(
      { data: { logoUrl: logoUrl || null, bannerText: bannerText.trim() || null } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Configurações salvas!" });
        },
        onError: () => toast({ variant: "destructive", title: "Erro ao salvar configurações" }),
      },
    );
  }

  if (isLoading) return <Spinner />;

  const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
  const previewSrc = logoUrl || `${basePath}/logo.svg`;

  return (
    <div className="space-y-8 max-w-lg">
      <div>
        <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Configurações</h2>
        <p className="text-sm text-muted-foreground mt-1">Personalize a aparência da loja.</p>
      </div>

      {/* Banner text */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Settings2 className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg uppercase tracking-tight">Faixa do Topo</h3>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-1 block">Texto da faixa azul</label>
          <Input
            value={bannerText}
            onChange={(e) => setBannerText(e.target.value)}
            className="bg-secondary/50 border-border"
            placeholder="A loja oficial da Wave Roleplay — compre com segurança!"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Deixe em branco para usar o texto padrão.
          </p>
        </div>
      </div>

      {/* Logo */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Image className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg uppercase tracking-tight">Logo da Loja</h3>
        </div>

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-xl border border-border bg-secondary/30 flex items-center justify-center overflow-hidden flex-shrink-0">
            <img
              src={previewSrc}
              alt="Logo preview"
              className="w-full h-full object-contain p-1"
              onError={(e) => {
                const t = e.target as HTMLImageElement;
                if (t.src !== `${window.location.origin}${basePath}/logo.svg`) {
                  t.src = `${basePath}/logo.svg`;
                }
              }}
            />
          </div>
          <div className="text-xs text-muted-foreground leading-relaxed">
            O logo aparece na navbar e no rodapé.
            Deixe em branco para usar o arquivo <code className="bg-secondary px-1 py-0.5 rounded">logo.svg</code> padrão.
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-1 block">URL do Logo</label>
          <Input
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            className="bg-secondary/50 border-border"
            placeholder="https://exemplo.com/logo.png"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Suporta PNG, SVG, WebP, etc. A URL deve ser pública e acessível.
          </p>
        </div>
      </div>

      <Button onClick={handleSave} disabled={updateSettings.isPending} className="gap-2">
        {updateSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar configurações"}
      </Button>
    </div>
  );
}

/* ─────────────────────────────── Helpers ────────────────────────────────── */
function Spinner() {
  return (
    <div className="flex h-full items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}
