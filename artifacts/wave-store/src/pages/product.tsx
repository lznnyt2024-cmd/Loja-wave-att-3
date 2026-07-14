import { useGetProduct, useListActivePromotions, getGetProductQueryKey } from "@workspace/api-client-react";
import type { Promotion } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowLeft, Zap, Star, Gem, Package, ShieldCheck, ZapIcon, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function getPromoForProduct(
  productId: number,
  category: string,
  promos: Promotion[],
): Promotion | null {
  const byProduct = promos.find(
    (p) => p.targetType === "PRODUCTS" && p.targetSlugs?.includes(String(productId)),
  );
  if (byProduct) return byProduct;
  const byCategory = promos.find(
    (p) => p.targetType === "CATEGORIES" && p.targetSlugs?.includes(category),
  );
  if (byCategory) return byCategory;
  return promos.find((p) => p.targetType === "ALL") ?? null;
}

function calcPromoPrice(priceCents: number, promo: Promotion): number {
  if (promo.discountType === "PERCENT") {
    return Math.max(0, Math.round(priceCents * (1 - promo.discountValue / 100)));
  }
  return Math.max(0, priceCents - promo.discountValue);
}

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const productId = parseInt(params?.id || "0", 10);
  const { toast } = useToast();

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
      queryKey: getGetProductQueryKey(productId),
    },
  });

  const { data: activePromos = [] } = useListActivePromotions({
    query: { queryKey: ["/api/promotions/active"] },
  });

  const promo = product ? getPromoForProduct(product.id, product.category, activePromos) : null;
  const promoPriceCents = promo && product ? calcPromoPrice(product.priceCents, promo) : null;

  const CategoryIcon = ({ category }: { category?: string }) => {
    switch (category) {
      case "VEICULO": return <Zap className="w-5 h-5" />;
      case "VIP": return <Star className="w-5 h-5" />;
      case "COIN": return <Gem className="w-5 h-5" />;
      default: return <Package className="w-5 h-5" />;
    }
  };

  function handleAddToCart() {
    if (!product) return;
    // Save to localStorage cart
    const existing = JSON.parse(localStorage.getItem("wave_cart") || "[]") as number[];
    if (!existing.includes(product.id)) {
      localStorage.setItem("wave_cart", JSON.stringify([...existing, product.id]));
    }
    toast({
      title: "Adicionado ao carrinho!",
      description: product.name,
    });
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse">
        <div className="h-6 w-24 bg-secondary rounded mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          <div className="aspect-square bg-secondary rounded-2xl" />
          <div className="space-y-6 pt-8">
            <div className="h-8 w-32 bg-secondary rounded-full" />
            <div className="h-12 w-3/4 bg-secondary rounded" />
            <div className="h-16 w-1/3 bg-secondary rounded" />
            <div className="h-32 bg-secondary rounded mt-8" />
            <div className="h-14 bg-secondary rounded-xl mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h1 className="font-display font-bold text-3xl uppercase mb-4">Produto não encontrado</h1>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link href="/">Voltar para a loja</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 lg:py-16">
      <Link href="/" className="inline-flex items-center gap-2 font-medium text-sm text-muted-foreground hover:text-foreground mb-8 lg:mb-12 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar à loja
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Product Image */}
        <div className="aspect-square bg-secondary/20 border border-border rounded-2xl p-8 lg:p-16 flex items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-50" />
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain relative z-10 drop-shadow-2xl transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center text-muted-foreground/30 relative z-10">
              <Package className="w-32 h-32" />
            </div>
          )}
          {/* Promo badge on product page */}
          {promo && promoPriceCents !== null && (
            <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-black uppercase px-3 py-1 rounded-full z-20">
              {promo.discountType === "PERCENT" ? `${promo.discountValue}% OFF` : `-${formatPrice(promo.discountValue)}`}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono text-sm font-bold uppercase tracking-wider self-start mb-6">
            <CategoryIcon category={product.category} />
            {product.category}
          </div>

          <h1 className="font-display font-bold text-4xl lg:text-5xl uppercase tracking-tight text-foreground mb-6">
            {product.name}
          </h1>

          {/* Price — show promo price if applicable */}
          <div className="flex items-end gap-3 mb-8">
            {promoPriceCents !== null ? (
              <>
                <div className="font-mono font-bold text-4xl lg:text-5xl text-primary">
                  {formatPrice(promoPriceCents)}
                </div>
                <div className="font-mono text-xl text-muted-foreground line-through mb-1.5 opacity-40">
                  {formatPrice(product.priceCents)}
                </div>
              </>
            ) : (
              <div className="font-mono font-bold text-4xl lg:text-5xl text-foreground">
                {formatPrice(product.priceCents)}
              </div>
            )}
          </div>

          <div className="prose prose-invert prose-p:text-muted-foreground prose-p:leading-relaxed mb-10">
            <p className="whitespace-pre-wrap">{product.description}</p>
          </div>

          <div className="mt-auto space-y-4">
            <div className="flex items-start gap-4 bg-secondary/30 p-5 rounded-xl border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                <ZapIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm uppercase text-foreground mb-1">Entrega Rápida</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Entrega automatizada diretamente no servidor após a confirmação do pagamento via PIX ou Cartão.
                </p>
              </div>
            </div>

            {/* Two stacked full-width buttons */}
            <Button
              className="w-full h-14 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] gap-3"
              asChild
            >
              <Link href={`/checkout/${product.id}`}>
                <ShoppingCart className="w-5 h-5" /> Comprar
              </Link>
            </Button>

            <Button
              variant="outline"
              className="w-full h-12 text-sm font-bold uppercase tracking-wider rounded-xl border-border hover:border-primary/40 hover:bg-primary/5 transition-all active:scale-[0.98] gap-2"
              onClick={handleAddToCart}
            >
              <Check className="w-4 h-4" /> Adicionar ao carrinho
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground/60">
              <ShieldCheck className="w-4 h-4" /> Pagamento 100% seguro
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
