import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="font-display font-bold text-4xl uppercase tracking-tight mb-3">
          404
        </h1>
        <p className="text-muted-foreground mb-8">Página não encontrada.</p>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/">Voltar à loja</Link>
        </Button>
      </div>
    </div>
  );
}
