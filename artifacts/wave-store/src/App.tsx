import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ProductDetail from "@/pages/product";
import Checkout from "@/pages/checkout";
import OrderStatusPage from "@/pages/order";
import AdminDashboard from "@/pages/admin";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Route, Switch, Router as WouterRouter, useLocation, Redirect } from "wouter";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

// ── Clerk wiring ───────────────────────────────────────────────────────────
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}
// ──────────────────────────────────────────────────────────────────────────

const ADMIN_EMAILS = ["waveroleplay2026@gmail.com", "leoenrique401@gmail.com"];

export function useIsAdmin() {
  const { user, isLoaded } = useUser();
  const isAdmin =
    isLoaded &&
    !!user &&
    user.emailAddresses.some((e) =>
      ADMIN_EMAILS.includes(e.emailAddress.toLowerCase()),
    );
  return { isAdmin, isLoaded };
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsVariant: "blockButton" as const,
  },
  variables: {
    colorPrimary: "#0080FF",
    colorForeground: "#f7f7f9",
    colorMutedForeground: "#8b8ba0",
    colorDanger: "#ef4444",
    colorBackground: "#0e0e18",
    colorInput: "#1a1a28",
    colorInputForeground: "#f7f7f9",
    colorNeutral: "#2e2e45",
    fontFamily: "'Outfit', sans-serif",
    borderRadius: "0.625rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox:
      "bg-[#0e0e18] border border-[#2e2e45] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl shadow-[#0080FF]/10",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-white font-bold",
    headerSubtitle: "text-[#8b8ba0]",
    socialButtonsBlockButtonText: "text-white font-medium",
    socialButtonsBlockButton:
      "border border-[#2e2e45] hover:border-[#0080FF]/40 bg-[#1a1a28] transition-colors",
    formFieldLabel: "text-[#8b8ba0] text-sm",
    formFieldInput:
      "bg-[#1a1a28] border-[#2e2e45] text-white focus:border-[#0080FF]",
    formButtonPrimary: "bg-[#0080FF] hover:bg-[#0066CC] text-white font-bold",
    footerActionLink: "text-[#0080FF] hover:text-[#3399FF]",
    footerActionText: "text-[#8b8ba0]",
    dividerText: "text-[#8b8ba0]",
    dividerLine: "bg-[#2e2e45]",
    identityPreviewEditButton: "text-[#0080FF]",
    alert: "border border-[#2e2e45] bg-[#1a1a28]",
    alertText: "text-white",
    footerAction: "border-t border-[#2e2e45]",
    otpCodeFieldInput: "bg-[#1a1a28] border-[#2e2e45] text-white",
  },
};

function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-background">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-background">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

/** Clears the React Query cache when the signed-in user changes */
function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function Router() {
  const { isAdmin } = useIsAdmin();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/product/:id" component={ProductDetail} />
          <Route path="/checkout/:productId" component={Checkout} />
          <Route path="/order/:id" component={OrderStatusPage} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route path="/admin">
            {isAdmin ? <AdminDashboard /> : <Redirect to="/" />}
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Acesso Restrito",
            subtitle: "Entre com sua conta autorizada",
          },
        },
        signUp: {
          start: {
            title: "Criar conta",
            subtitle: "Registre-se para acessar o painel",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
