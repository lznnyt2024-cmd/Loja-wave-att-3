import { useListProducts, useListCategories, useListActivePromotions } from "@workspace/api-client-react";
import type { Promotion } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { Link } from "wouter";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { PixIcon } from "@/components/ui/pix-icon";

/** Finds the best active promotion for a product */
function getPromoForProduct(
  productId: number,
  category: string,
  promos: Promotion[],
): Promotion | null {
  // Priority: PRODUCTS > CATEGORIES > ALL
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

/** Calculates the discounted price in cents */
function calcPromoPrice(priceCents: number, promo: Promotion): number {
  if (promo.discountType === "PERCENT") {
    return Math.max(0, Math.round(priceCents * (1 - promo.discountValue / 100)));
  }
  return Math.max(0, priceCents - promo.discountValue);
}

/** Badge label for a promo */
function promoBadge(promo: Promotion): string {
  if (promo.discountType === "PERCENT") return `${promo.discountValue}% OFF`;
  return `-${formatPrice(promo.discountValue)}`;
}

export default function Home() {
  const searchParams = new URLSearchParams(window.location.search);
  const categoryFilter = searchParams.get("category") || undefined;

  const { data: categories } = useListCategories(
    {},
    { query: { queryKey: ["/api/categories"] } },
  );

  const { data: products, isLoading } = useListProducts(
    categoryFilter ? { category: categoryFilter } : {},
    { query: { queryKey: ["/api/products", categoryFilter] } },
  );

  const { data: activePromos = [] } = useListActivePromotions({
    query: { queryKey: ["/api/promotions/active"] },
  });

  // Build category list: if filtering, just that one; otherwise all active categories
  const categoryList = categoryFilter
    ? (categories?.filter((c) => c.slug === categoryFilter) ?? [{ slug: categoryFilter, name: categoryFilter }])
    : (categories ?? []);

  return (
    <div className="w-full min-h-screen bg-background" translate="no">
      <div className="container mx-auto px-4 py-10 lg:py-14">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card animate-pulse h-[360px]" />
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-24 border border-border bg-card rounded-2xl">
            <h3 className="font-display font-bold text-2xl uppercase mb-2">Nenhum item encontrado</h3>
            <p className="text-sm text-muted-foreground mb-6">Tente limpar os filtros.</p>
            <Link href="/" className="inline-block px-6 py-2 border border-border rounded-full text-sm font-medium hover:border-primary/50 transition-colors">
              Limpar filtros
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
            {categoryList.map((cat) => {
              const slug = "slug" in cat ? cat.slug : cat;
              const label = "name" in cat ? cat.name : cat;
              const catProducts = products?.filter((p) => p.category === slug) ?? [];
              if (catProducts.length === 0) return null;

              return (
                <section key={slug}>
                  {/* Category label */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="inline-block border-2 border-foreground/70 px-4 py-1.5 rounded-sm">
                      <span className="font-display font-black text-sm uppercase tracking-[0.15em] text-foreground">
                        {label}
                      </span>
                    </div>
                    {!categoryFilter && (
                      <Link
                        href={`/?category=${slug}`}
                        className="text-xs font-semibold text-muted-foreground hover:text-primary transition-colors uppercase tracking-wide"
                      >
                        Ver todos →
                      </Link>
                    )}
                  </div>

                  {/* Product grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {catProducts.map((product) => {
                      const promo = getPromoForProduct(product.id, product.category, activePromos);
                      const promoPriceCents = promo ? calcPromoPrice(product.priceCents, promo) : null;

                      return (
                        <Link key={product.id} href={`/product/${product.id}`} className="block group">
                          <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_24px_-6px_hsl(217,100%,50%,0.35)]">
                            {/* Image */}
                            <div className="relative aspect-square bg-secondary/30 overflow-hidden">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ShoppingCart className="w-10 h-10 text-muted-foreground/30" />
                                </div>
                              )}
                              {/* Promo badge — only when a real promotion is active */}
                              {promo && (
                                <div className="absolute top-2.5 left-2.5 bg-primary text-primary-foreground text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                                  {promoBadge(promo)}
                                </div>
                              )}
                              <div className="absolute top-2.5 right-2.5 bg-background/70 backdrop-blur-sm rounded-full p-1">
                                <PixIcon className="w-5 h-5" />
                              </div>
                            </div>

                            {/* Info */}
                            <div className="p-3 sm:p-4 flex flex-col gap-3">
                              <h3 className="font-display font-bold text-sm sm:text-base uppercase tracking-tight line-clamp-1">
                                {product.name}
                              </h3>
                              <div>
                                {/* Price — crossed-out original only when promo is active */}
                                {promoPriceCents !== null ? (
                                  <>
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                      <span className="font-mono text-xs text-muted-foreground line-through opacity-60">
                                        {formatPrice(product.priceCents)}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono font-black text-lg sm:text-xl text-primary">
                                        {formatPrice(promoPriceCents)}
                                      </span>
                                      <PixIcon className="w-5 h-5 opacity-80" />
                                    </div>
                                  </>
                                ) : (
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono font-black text-lg sm:text-xl">
                                      {formatPrice(product.priceCents)}
                                    </span>
                                    <PixIcon className="w-5 h-5 opacity-80" />
                                  </div>
                                )}
                                <p className="text-[11px] text-green-400 font-medium mt-0.5">
                                  À vista no Pix
                                </p>
                              </div>

                              {/* Comprar button — always blue, navigates to product page */}
                              <div className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold uppercase tracking-wider text-xs rounded-lg h-9 sm:h-10 transition-all duration-200 active:scale-[0.98] hover:bg-primary/90">
                                <ArrowRight className="w-3.5 h-3.5" />
                                Comprar
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
