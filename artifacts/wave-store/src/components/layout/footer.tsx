import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";

const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background mt-20" translate="no">
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 group mb-6">
              <img src={`${basePath}/logo.svg`} alt="Wave Roleplay" className="w-10 h-10 rounded-xl" />
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-xl uppercase tracking-tighter">Wave Roleplay</span>
                <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
              </div>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              A loja oficial da Wave Roleplay. Todas as compras realizadas por este site são oficiais.
              Não nos responsabilizamos por transações realizadas com terceiros.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground mb-5">Navegação</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Início</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground mb-5">Suporte</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a href="https://discord.gg/REwW9fm59" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  Discord do Servidor
                </a>
              </li>
              <li><a href="#" className="hover:text-primary transition-colors">Termos de Serviço</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Política de Reembolso</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground/50">
          <p>
            © {new Date().getFullYear()} Wave Roleplay. Todos os direitos reservados.
            <Link
              href="/sign-in"
              className="inline-block opacity-[0.04] hover:opacity-[0.06] transition-opacity select-none ml-2 text-[9px] leading-none align-middle cursor-default"
              tabIndex={-1}
              aria-hidden="true"
            >
              ·
            </Link>
          </p>
          <p>Não afiliado à Rockstar Games ou Take-Two Interactive.</p>
        </div>
      </div>
    </footer>
  );
}
