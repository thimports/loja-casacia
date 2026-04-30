import { Link } from "react-router-dom";
import { Home, Search, User, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

interface MobileBottomNavProps {
  onSearchClick?: () => void;
}

export const MobileBottomNav = ({ onSearchClick }: MobileBottomNavProps) => {
  const { totalItems, openCart } = useCart();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border safe-area-pb">
      <div className="flex items-center justify-around py-2">
        <Link
          to="/"
          className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors py-1 px-3"
        >
          <Home size={20} strokeWidth={1.5} />
          <span className="text-[10px]">Início</span>
        </Link>

        <button
          onClick={onSearchClick}
          className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors py-1 px-3"
        >
          <Search size={20} strokeWidth={1.5} />
          <span className="text-[10px]">Pesquisar</span>
        </button>

        <Link
          to="/"
          className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors py-1 px-3"
        >
          <User size={20} strokeWidth={1.5} />
          <span className="text-[10px]">Conta</span>
        </Link>

        <button
          onClick={openCart}
          className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors py-1 px-3 relative"
        >
          <ShoppingBag size={20} strokeWidth={1.5} />
          <span className="text-[10px]">Carrinho</span>
          {totalItems > 0 && (
            <span className="absolute top-0 right-1 min-w-[16px] h-4 bg-foreground text-background text-[9px] font-bold rounded-full flex items-center justify-center px-1">
              {totalItems > 9 ? "9+" : totalItems}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};
