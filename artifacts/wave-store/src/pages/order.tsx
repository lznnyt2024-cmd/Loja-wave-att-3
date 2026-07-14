import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Clock, XCircle, PackageOpen, AlertTriangle, Loader2, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function OrderStatusPage() {
  const [, params] = useRoute("/order/:id");
  const orderId = parseInt(params?.id || "0", 10);
  const queryClient = useQueryClient();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: order, isLoading, isError, refetch } = useGetOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId) },
  });

  useEffect(() => {
    if (!order || !autoRefresh) return;
    if (order.status === "PENDING") {
      const interval = setInterval(() => { refetch(); }, 5000);
      return () => clearInterval(interval);
    } else {
      setAutoRefresh(false);
    }
  }, [order?.status, refetch, autoRefresh]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-6" />
        <h2 className="font-display font-medium text-lg uppercase tracking-widest text-muted-foreground">Buscando pedido...</h2>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-destructive" />
        </div>
        <h1 className="font-display font-bold text-3xl uppercase tracking-tight mb-4">Pedido não encontrado</h1>
        <p className="font-mono text-muted-foreground mb-8">Verifique o link ou entre em contato com o suporte.</p>
        <Button asChild variant="outline" className="rounded-full"><Link href="/">Voltar à Loja</Link></Button>
      </div>
    );
  }

  const StatusDisplay = () => {
    switch (order.status) {
      case "PENDING":
        return (
          <div className="bg-card border border-border rounded-2xl p-8 lg:p-12 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500/50" />
            <div className="w-20 h-20 rounded-full bg-yellow-500/10 flex items-center justify-center mb-6">
              <Clock className="w-10 h-10 text-yellow-500 animate-pulse" />
            </div>
            <h2 className="font-display font-bold text-3xl uppercase tracking-tight mb-3">Aguardando Pagamento</h2>
            <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
              Seu pedido foi gerado com sucesso. Conclua o pagamento na aba aberta ou clicando no botão abaixo para garantir seus itens.
            </p>
            {order.checkoutUrl && (
              <Button asChild className="h-12 px-8 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold uppercase tracking-wider">
                <a href={order.checkoutUrl} target="_blank" rel="noopener noreferrer">
                  Pagar Agora <ArrowUpRight className="ml-2 w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        );
      case "PAID":
        return (
          <div className="bg-card border border-border rounded-2xl p-8 lg:p-12 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-display font-bold text-3xl uppercase tracking-tight mb-3">Pagamento Confirmado!</h2>
            <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
              Seu pagamento foi confirmado. Seu pedido está sendo processado e será entregue em breve.
            </p>
          </div>
        );
      case "DELIVERED":
        return (
          <div className="bg-card border border-border rounded-2xl p-8 lg:p-12 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6">
              <PackageOpen className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="font-display font-bold text-3xl uppercase tracking-tight mb-3">Pedido Entregue!</h2>
            <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
              Seu pedido foi entregue com sucesso. Aproveite!
            </p>
            <Button asChild variant="outline" className="rounded-full"><Link href="/">Comprar mais</Link></Button>
          </div>
        );
      case "CANCELLED":
      case "EXPIRED":
        return (
          <div className="bg-card border border-border rounded-2xl p-8 lg:p-12 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-destructive/50" />
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
              <XCircle className="w-10 h-10 text-destructive" />
            </div>
            <h2 className="font-display font-bold text-3xl uppercase tracking-tight mb-3">
              {order.status === "CANCELLED" ? "Pedido Cancelado" : "Pedido Expirado"}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
              {order.status === "CANCELLED" ? "Este pedido foi cancelado." : "O prazo de pagamento expirou."}
            </p>
            <Button asChild variant="outline" className="rounded-full"><Link href="/">Voltar à loja</Link></Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 lg:py-16 max-w-4xl">
      <Link href="/" className="inline-flex items-center gap-2 font-medium text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar à loja
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl lg:text-4xl uppercase tracking-tight">Pedido #{order.id}</h1>
          <p className="font-mono text-sm text-muted-foreground mt-2">Realizado em {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <StatusDisplay />

      <div className="mt-8 bg-card border border-border rounded-2xl p-6 lg:p-8 shadow-sm">
        <h3 className="font-sans font-bold text-sm uppercase tracking-widest text-muted-foreground mb-6">Detalhes do Pedido</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase font-mono mb-1">Produto</span>
              <span className="font-medium text-foreground">{order.productName}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase font-mono mb-1">Quantidade</span>
              <span className="font-medium font-mono text-foreground">{order.quantity}x</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase font-mono mb-1">Total Pago</span>
              <span className="font-mono font-bold text-xl text-primary">{formatPrice(order.totalCents)}</span>
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase font-mono mb-1">Cliente</span>
              <span className="font-medium text-foreground">{order.customerName}</span>
            </div>
            {order.discordUsername && (
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground uppercase font-mono mb-1">Discord</span>
                <div className="bg-secondary/50 rounded-md px-3 py-1.5 inline-block w-fit mt-1">
                  <span className="font-mono text-sm text-foreground">{order.discordUsername}</span>
                </div>
              </div>
            )}
            {order.cityId && (
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground uppercase font-mono mb-1">ID na Cidade</span>
                <div className="bg-secondary/50 rounded-md px-3 py-1.5 inline-block w-fit mt-1">
                  <span className="font-mono text-sm text-foreground">{order.cityId}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
