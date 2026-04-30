import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { CheckoutProvider } from "@/contexts/CheckoutContext";
import { CartDrawer } from "@/components/CartDrawer";
import { WishlistAnimation } from "@/components/WishlistAnimation";
import { PresenceTracker } from "@/components/PresenceTracker";
import { FacebookPixelTracker } from "@/components/FacebookPixelTracker";
import { SmartPreloadProvider } from "@/components/SmartPreloadProvider";
import Index from "./pages/Index";
import Collection from "./pages/Collection";
import ProductPage from "./pages/ProductPage";
import SobreFarmRio from "./pages/SobreFarmRio";
import NossasLojas from "./pages/NossasLojas";
import TrabalheConosco from "./pages/TrabalheConosco";
import Atendimento from "./pages/Atendimento";
import Trocas from "./pages/Trocas";
import Privacidade from "./pages/Privacidade";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import AdminAuth from "./pages/AdminAuth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CheckoutProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <SmartPreloadProvider />
                <PresenceTracker />
                <FacebookPixelTracker />
                <CartDrawer />
                <WishlistAnimation />
                <ScrollToTop />
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/colecao" element={<Collection />} />
                  <Route path="/produto/:slug" element={<ProductPage />} />
                  <Route path="/sobre" element={<SobreFarmRio />} />
                  <Route path="/lojas" element={<NossasLojas />} />
                  <Route path="/trabalhe-conosco" element={<TrabalheConosco />} />
                  <Route path="/atendimento" element={<Atendimento />} />
                  <Route path="/trocas" element={<Trocas />} />
                  <Route path="/privacidade" element={<Privacidade />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/favoritos" element={<Wishlist />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/auth" element={<AdminAuth />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </CheckoutProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
