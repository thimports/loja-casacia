import { Link, useNavigate } from "react-router-dom";
import { Menu, User, X, ChevronRight, Heart, Search, ChevronDown } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useState, useRef, useEffect } from "react";
import { useStoreProducts, StoreProduct } from "@/hooks/useStoreProducts";
import { AnnouncementBar } from "./AnnouncementBar";
import { useIsMobile } from "@/hooks/use-mobile";
import logoAmale from "@/assets/logo-casa-cia.png.jpeg";

interface HeaderProps {
  hideAnnouncement?: boolean;
  isHidden?: boolean;
}

// Search icon - simple magnifying glass (black)
const SearchIcon = ({ className = "" }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
    <path d="M16 16L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// People circle icon - Ionic style (gold)
const PeopleCircleIcon = ({ className = "" }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 512 512" className={className}>
    <circle cx="256" cy="256" r="240" fill="currentColor" opacity="0.15"/>
    <circle cx="220" cy="200" r="52" fill="currentColor"/>
    <ellipse cx="220" cy="340" rx="85" ry="52" fill="currentColor"/>
    <circle cx="340" cy="190" r="40" fill="currentColor"/>
    <ellipse cx="340" cy="300" rx="65" ry="42" fill="currentColor"/>
  </svg>
);

// Bag handle icon - Ionic style (gold)
const BagHandleIcon = ({ className = "" }: { className?: string }) => (
  <svg width="22" height="22" viewBox="0 0 512 512" className={className}>
    <path d="M80 176h352l-32 288H112L80 176z" fill="currentColor"/>
    <path d="M160 176v-32a96 96 0 01192 0v32" stroke="currentColor" strokeWidth="32" fill="none" strokeLinecap="round"/>
  </svg>
);

// Desktop bag icon (stroke style)
const BagIcon = ({ className = "" }: { className?: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M6 6H18L17 20H7L6 6Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 6V5C9 3.34315 10.3431 2 12 2C13.6569 2 15 3.34315 15 5V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Desktop user icon (stroke style)
const UserIcon = ({ className = "" }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M4 20C4 16.6863 7.13401 14 11 14H13C16.866 14 20 16.6863 20 20V21H4V20Z" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

export const Header = ({ hideAnnouncement = false, isHidden = false }: HeaderProps) => {
  const { totalItems, openCart } = useCart();
  const { totalItems: wishlistItems } = useWishlist();
  const { products } = useStoreProducts();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StoreProduct[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const menuItems = [
    { label: "Todos os Produtos", href: "/colecao" },
    { label: "Utensílios", href: "/colecao?categoria=utensilios" },
    { label: "Cozinha", href: "/colecao?categoria=cozinha" },
    { label: "Casa", href: "/colecao?categoria=casa" },
    { label: "Decoração", href: "/colecao?categoria=decoracao" },
  ];

  const institutionalItems = [
    { label: "Sobre a CASA & CIA", href: "/sobre" },
    { label: "Nossas Lojas", href: "/lojas" },
    { label: "Atendimento", href: "/atendimento" },
    { label: "Trabalhe Conosco", href: "/trabalhe-conosco" },
  ];

  // Close account dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when search opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Search products
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const query = searchQuery.toLowerCase();
      const results = products.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      ).slice(0, 6);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    if (isSearchOpen) {
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  const handleProductClick = (slug: string) => {
    navigate(`/produto/${slug}`);
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleDesktopSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/colecao?busca=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Desktop Header
  const DesktopHeader = () => (
    <header className={`sticky top-0 z-50 bg-background transition-transform duration-300 ${isHidden ? '-translate-y-full' : 'translate-y-0'}`}>
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img src={logoAmale} alt="CASA & CIA" className="h-[77px] w-auto" />
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleDesktopSearch} className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                ref={desktopSearchRef}
                type="text"
                placeholder="O que está buscando?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-4 pr-12 border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors"
              />
              <button 
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 bg-amale-gold rounded-full flex items-center justify-center text-white hover:bg-amale-gold/90 transition-colors"
              >
                <Search size={18} />
              </button>

              {/* Desktop Search Results Dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-lg shadow-lg z-50 max-h-[400px] overflow-y-auto">
                  <div className="p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
                      Resultados ({searchResults.length})
                    </p>
                    <div className="space-y-1">
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => handleProductClick(product.slug)}
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors text-left"
                        >
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-12 h-14 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                              {product.brand}
                            </p>
                            <p className="text-sm font-medium text-foreground line-clamp-1">
                              {product.name}
                            </p>
                            <p className="text-sm font-semibold text-foreground">
                              {formatPrice(product.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Account Section */}
          <div className="relative" ref={accountDropdownRef}>
            <button
              onClick={() => setIsAccountOpen(!isAccountOpen)}
              className="flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
            >
              <UserIcon />
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Entrar / Cadastrar</p>
                <p className="font-medium flex items-center gap-1">
                  Minha conta
                  <ChevronDown size={14} className={`transition-transform ${isAccountOpen ? 'rotate-180' : ''}`} />
                </p>
              </div>
            </button>

            {/* Account Dropdown */}
            {isAccountOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-lg z-50">
                <div className="p-4">
                  <p className="font-semibold mb-1">Entrar em minha conta</p>
                  <p className="text-xs text-muted-foreground mb-4">Insira seu e-mail e senha:</p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground">E-mail</label>
                      <input 
                        type="email" 
                        className="w-full h-9 px-3 border border-border rounded text-sm mt-1 focus:outline-none focus:border-foreground"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Senha</label>
                      <input 
                        type="password" 
                        className="w-full h-9 px-3 border border-border rounded text-sm mt-1 focus:outline-none focus:border-foreground"
                      />
                    </div>
                    <button className="w-full h-10 bg-foreground text-background rounded font-medium text-sm hover:bg-foreground/90 transition-colors">
                      Entrar
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border text-xs text-center space-y-2">
                    <p>Novo cliente? <Link to="/cadastro" className="underline" onClick={() => setIsAccountOpen(false)}>Criar sua conta</Link></p>
                    <p>Esqueceu sua senha? <Link to="/recuperar-senha" className="underline" onClick={() => setIsAccountOpen(false)}>Recuperar senha</Link></p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Cart */}
          <button
            onClick={openCart}
            className="flex items-center gap-2 hover:opacity-70 transition-opacity"
          >
            <div className="relative">
              <BagIcon />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-amale-gold text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            </div>
            <span className="text-sm font-medium">Carrinho</span>
          </button>
        </div>
      </div>
      
      {/* Gradient bar */}
      <div 
        className="h-[5px] w-full"
        style={{ background: 'linear-gradient(90deg, #000000 0%, #D19950 50%, #000000 100%)' }}
      />
    </header>
  );

  // Mobile Header
  const MobileHeader = () => (
    <>
      <header className={`sticky top-0 z-50 bg-background transition-transform duration-300 ${isHidden ? '-translate-y-full' : 'translate-y-0'}`}>
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left - Menu + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-1 -ml-1"
              aria-label="Menu"
            >
              <Menu size={24} strokeWidth={1.5} />
            </button>
            <Link to="/">
              <img src={logoAmale} alt="CASA & CIA" className="h-[62px] w-auto" />
            </Link>
          </div>

          {/* Right - Icons */}
          <div className="flex items-center gap-3">
            {/* Search Icon */}
            <button 
              onClick={handleSearchToggle}
              aria-label="Pesquisar"
            >
              <SearchIcon className="text-foreground" />
            </button>
            
            {/* Account Icon */}
            <Link to="/" aria-label="Minha conta">
              <PeopleCircleIcon className="text-amale-gold" />
            </Link>

            {/* Cart Icon */}
            <button
              onClick={openCart}
              className="relative"
              aria-label="Carrinho"
            >
              <BagHandleIcon className="text-amale-gold" />
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] bg-foreground text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-border bg-background">
            <div className="px-4 py-3">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="O que está buscando?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-muted rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-foreground"
                />
                <button 
                  onClick={handleSearchToggle}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="mt-3 border-t border-border pt-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
                    resultados ({searchResults.length})
                  </p>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {searchResults.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleProductClick(product.slug)}
                        className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors text-left"
                      >
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-12 h-14 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            {product.brand}
                          </p>
                          <p className="text-sm font-medium text-foreground line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchQuery.length > 1 && searchResults.length === 0 && (
                <div className="mt-3 text-center py-4">
                  <p className="text-sm text-muted-foreground">
                    nenhum produto encontrado para "{searchQuery}"
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Gradient bar */}
        <div 
          className="h-[5px] w-full"
          style={{ background: 'linear-gradient(90deg, #000000 0%, #D19950 50%, #000000 100%)' }}
        />
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[100]">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Menu Panel */}
          <div className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-background animate-slide-in-left">
            {/* Menu Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="text-sm font-semibold uppercase tracking-wider">Menu</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-1">
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            {/* Menu Items */}
            <div className="overflow-y-auto h-[calc(100vh-60px)]">
              <nav className="px-4">
                {menuItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="nav-mobile-item"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <ChevronRight size={18} className="text-muted-foreground" />
                  </Link>
                ))}
              </nav>

              {/* Divider */}
              <div className="my-4 border-t border-border" />

              {/* Institutional */}
              <nav className="px-4 pb-8">
                {institutionalItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="block py-3 text-sm text-muted-foreground"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              {/* Account Section */}
              <div className="px-4 py-6 bg-muted">
                <Link
                  to="/"
                  className="flex items-center gap-3 text-sm font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User size={20} strokeWidth={1.5} />
                  <span>entrar / cadastrar</span>
                </Link>
                <Link
                  to="/favoritos"
                  className="flex items-center gap-3 text-sm font-medium mt-4"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Heart size={20} strokeWidth={1.5} className={wishlistItems > 0 ? "text-red-500 fill-red-500" : ""} />
                  <span>favoritos {wishlistItems > 0 && `(${wishlistItems})`}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return isMobile ? <MobileHeader /> : <DesktopHeader />;
};
