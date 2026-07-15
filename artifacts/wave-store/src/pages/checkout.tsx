import {
  useGetProduct,
  useCreateOrder,
  validateCoupon,
  getGetProductQueryKey,
} from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { useRoute, useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  ArrowLeft,
  Loader2,
  ShieldCheck,
  CreditCard,
  Minus,
  Plus,
  Tag,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  customerEmail: z.string().email("E-mail inválido"),
  discordUsername: z.string().min(2, "Informe seu usuário do Discord"),
  cityId: z.string().min(1, "Informe seu ID na cidade"),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, params] = useRoute("/checkout/:productId");
  const productId = parseInt(params?.productId || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [qtyStr, setQtyStr] = useState("1");
  const quantity = Math.max(1, Math.min(99, parseInt(qtyStr, 10) || 1));
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountCents, setDiscountCents] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; valid: boolean } | null>(null);
  const [validating, setValidating] = useState(false);

  const { data: product, isLoading: productLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) },
  });

  const createOrder = useCreateOrder();

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", customerEmail: "", discordUsername: "", cityId: "" },
  });

  const subtotalCents = product ? product.priceCents * quantity : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);

  function adjustQty(delta: number) {
    const next = Math.max(1, Math.min(99, (parseInt(qtyStr, 10) || 1) + delta));
    setQtyStr(String(next));
    if (appliedCoupon) { setAppliedCoupon(null); setDiscountCents(0); setCouponMessage(null); }
  }

  async function handleApplyCoupon() {
    if (!couponInput.trim() || !product) return;
    setValidating(true);
    try {
      const data = await validateCoupon({
        code: couponInput.trim(),
        priceCents: product.priceCents * quantity,
        productId: product.id,
        category: product.category,
      } as any);
      if (data.valid) {
        setAppliedCoupon(couponInput.trim().toUpperCase());
        setDiscountCents(data.discountCents);
        setCouponMessage({ text: data.message, valid: true });
      } else {
        setAppliedCoupon(null);
        setDiscountCents(0);
        setCouponMessage({ text: data.message, valid: false });
      }
    } catch {
      setCouponMessage({ text: "Erro ao validar cupom.", valid: false });
    } finally {
      setValidating(false);
    }
  }

  function onSubmit(values: CheckoutForm) {
    if (!product) return;
    createOrder.mutate(
      {
        data: {
          productId: product.id,
          quantity,
          customerName: values.customerName,
          customerEmail: values.customerEmail,
          discordUsername: values.discordUsername,
          cityId: values.cityId,
          couponCode: appliedCoupon ?? undefined,
        },
      },
      {
        onSuccess: (order) => {
          if (order.checkoutUrl) {
            window.location.href = order.checkoutUrl;
          } else {
            setLocation(`/order/${order.id}`);
          }
        },
        onError: () => {
          toast({ variant: "destructive", title: "Erro ao criar pedido", description: "Não foi possível iniciar o checkout. Tente novamente." });
        },
      },
    );
  }

  if (productLoading) {
    return (
      <div className="container mx-auto px-4 py-32 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h1 className="font-display font-bold text-3xl uppercase mb-4">Produto não encontrado</h1>
        <Button asChild variant="outline" className="rounded-full"><Link href="/">Voltar</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 lg:py-14 max-w-5xl" translate="no">
      <Link href={`/product/${productId}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar ao produto
      </Link>

      <h1 className="font-display font-bold text-3xl lg:text-4xl uppercase tracking-tight mb-10">
        Finalizar Pedido
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: form + payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 lg:p-8">
            <h2 className="font-display font-bold text-lg uppercase tracking-wider mb-6">Seus dados</h2>
            <Form {...form}>
              <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="customerName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome completo</FormLabel>
                    <FormControl><Input placeholder="Seu nome completo" {...field} className="bg-secondary/50 border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="customerEmail" render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl><Input type="email" placeholder="seu@email.com" {...field} className="bg-secondary/50 border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="discordUsername" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome de usuário do Discord</FormLabel>
                    <FormControl><Input placeholder="usuario#0000 ou @usuario" {...field} className="bg-secondary/50 border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="cityId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seu ID na cidade</FormLabel>
                    <FormControl><Input placeholder="Ex: 12345" {...field} className="bg-secondary/50 border-border" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </form>
            </Form>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 lg:p-8 space-y-5">
            <div className="flex items-start gap-3 bg-secondary/40 rounded-xl p-4 border border-border">
              <CreditCard className="w-5 h-5 flex-shrink-0 text-muted-foreground mt-0.5" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                Você será redirecionado para a plataforma de pagamento seguro para finalizar a compra com PIX ou Cartão.
              </p>
            </div>

            {/* Quantity + Coupon */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground">Quantidade</label>
                <div className="flex items-center gap-0 border border-border rounded-lg overflow-hidden bg-secondary/40 w-fit">
                  <button type="button" onClick={() => adjustQty(-1)} className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number" min={1} max={99} value={qtyStr}
                    onChange={(e) => setQtyStr(e.target.value)}
                    onBlur={(e) => {
                      const n = parseInt(e.target.value, 10);
                      setQtyStr(String(isNaN(n) || n < 1 ? 1 : Math.min(99, n)));
                    }}
                    className="w-14 h-10 text-center bg-transparent text-sm font-bold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button type="button" onClick={() => adjustQty(1)} className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-sm font-medium text-muted-foreground">Cupom de desconto</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <input
                      type="text" value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleApplyCoupon())}
                      placeholder="CODIGO"
                      className="w-full h-10 pl-9 pr-3 bg-secondary/40 border border-border rounded-lg text-sm font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-muted-foreground"
                    />
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleApplyCoupon} disabled={!couponInput.trim() || validating} className="h-10 px-4 border-border hover:border-primary/50">
                    {validating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Aplicar"}
                  </Button>
                </div>
                {couponMessage && (
                  <p className={`text-xs font-medium ${couponMessage.valid ? "text-green-400" : "text-destructive"}`}>{couponMessage.text}</p>
                )}
              </div>
            </div>

            <Button
              type="submit" form="checkout-form" disabled={createOrder.isPending}
              className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] gap-2"
            >
              {createOrder.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pagar ${formatPrice(totalCents)}`}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/60">
              <ShieldCheck className="w-3.5 h-3.5" /> Pagamento 100% seguro
            </div>
          </div>
        </div>

        {/* Right column: summary */}
        <div className="lg:col-span-5">
          <div className="bg-secondary/20 border border-border rounded-2xl p-6 sticky top-28">
            <h2 className="font-display font-bold text-lg uppercase tracking-wider mb-5 pb-4 border-b border-border/50">
              Resumo do Pedido
            </h2>
            <div className="flex gap-4 mb-6">
              <div className="w-20 h-20 rounded-xl bg-card border border-border overflow-hidden flex-shrink-0">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                    <CreditCard className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-sm leading-tight line-clamp-2">{product.name}</h3>
                <p className="font-mono text-xs text-muted-foreground mt-1">Qtd: {quantity}</p>
              </div>
            </div>
            <div className="space-y-3 font-mono text-sm border-t border-border/50 pt-4">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>{formatPrice(subtotalCents)}</span>
              </div>
              <div className="flex justify-between">
                <span className={discountCents > 0 ? "text-green-400" : "text-muted-foreground"}>Descontos</span>
                <span className={discountCents > 0 ? "text-green-400" : "text-muted-foreground"}>
                  {discountCents > 0 ? `- ${formatPrice(discountCents)}` : formatPrice(0)}
                </span>
              </div>
              <div className="flex justify-between items-center text-base pt-3 border-t border-border/50">
                <span className="font-sans font-bold text-foreground">Total</span>
                <span className="font-black text-primary text-lg">{formatPrice(totalCents)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
