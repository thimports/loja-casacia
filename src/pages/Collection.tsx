import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { useSearchParams, Link } from "react-router-dom";
import { ChevronRight, ChevronDown, SlidersHorizontal, X, LayoutGrid, Square } from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";

const PRODUCTS_PER_PAGE = 12;
const PRODUCTS_INCREMENT = 12;

const Collection = () => {
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get("categoria");
  const [sortBy, setSortBy] = useState("relevancia");
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);
  const [gridColumns, setGridColumns] = useState<1 | 2>(2);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Get products from database
  const { products: storeProducts, isLoading: productsLoading } = useStoreProducts();

  // Reset visible count when category changes
  useEffect(() => {
    setVisibleCount(PRODUCTS_PER_PAGE);
    setIsInitialLoad(true);
    const timer = setTimeout(() => setIsInitialLoad(false), 100);
    return () => clearTimeout(timer);
  }, [categoria]);

  // Initial load complete
  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 50);
    return () => clearTimeout(timer);
  }, []);

  // Memoize filtered products
  const filteredProducts = useMemo(() => {
    try {
      if (!categoria) return storeProducts;
      return storeProducts.filter(p => p.category === categoria);
    } catch {
      return storeProducts;
    }
  }, [categoria, storeProducts]);

  const getCategoryTitle = useCallback(() => {
    const titles: Record<string, string> = {
      utensilios: "Utensílios",
      cozinha: "Cozinha",
      casa: "Casa",
      decoracao: "Decoração",
    };
    return titles[categoria || ""] || "Todos os Produtos";
  }, [categoria]);

  // Memoize categories with counts
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    storeProducts.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return [
      { key: "utensilios", label: "utensílios", count: counts.utensilios || 0 },
      { key: "cozinha", label: "cozinha", count: counts.cozinha || 0 },
      { key: "casa", label: "casa", count: counts.casa || 0 },
      { key: "decoracao", label: "decoração", count: counts.decoracao || 0 },
    ];
  }, [storeProducts]);

  const sortOptions = useMemo(() => [
    { value: "relevancia", label: "mais vendidos" },
    { value: "menor-preco", label: "menor preço" },
    { value: "maior-preco", label: "maior preço" },
    { value: "novidades", label: "novidades" },
  ], []);

  // Memoize sorted products
  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    if (sortBy === "menor-preco") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "maior-preco") {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [filteredProducts, sortBy]);

  // Get visible products slice
  const visibleProducts = useMemo(() => 
    sortedProducts.slice(0, visibleCount),
    [sortedProducts, visibleCount]
  );

  const hasMoreProducts = visibleCount < sortedProducts.length;

  const loadMoreProducts = useCallback(() => {
    if (hasMoreProducts && !isLoading) {
      setIsLoading(true);
      requestAnimationFrame(() => {
        setVisibleCount(prev => Math.min(prev + PRODUCTS_INCREMENT, sortedProducts.length));
        setIsLoading(false);
      });
    }
  }, [hasMoreProducts, isLoading, sortedProducts.length]);

  // Infinite scroll with IntersectionObserver
  useEffect(() => {
    const currentRef = loadMoreRef.current;
    if (!currentRef) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreProducts && !isLoading) {
          loadMoreProducts();
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    observer.observe(currentRef);
    return () => observer.disconnect();
  }, [hasMoreProducts, isLoading, loadMoreProducts]);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    if (!showSort) return;
    
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-sort-dropdown]')) {
        setShowSort(false);
      }
    };
    
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showSort]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <div className="bg-muted py-12 px-4 text-center">
          <h1 className="text-2xl md:text-3xl font-serif font-medium text-foreground mb-2">
            {getCategoryTitle()}
          </h1>
          <p className="text-sm text-muted-foreground">
            Utensílios com design e qualidade
          </p>
        </div>

        {/* Breadcrumb & Product Count */}
        <div className="px-4 py-3 border-b border-border">
          <nav className="flex items-center gap-1 text-[11px]" aria-label="Navegação">
            <Link to="/" className="text-primary hover:underline">Home</Link>
            <ChevronRight size={10} className="text-muted-foreground" aria-hidden="true" />
            {categoria ? (
              <>
                <Link to="/colecao" className="text-muted-foreground hover:text-foreground hover:underline transition-colors">Produtos</Link>
                <ChevronRight size={10} className="text-muted-foreground" aria-hidden="true" />
                <span className="text-foreground font-medium">{getCategoryTitle()}</span>
              </>
            ) : (
              <span className="text-foreground font-medium">Produtos</span>
            )}
          </nav>
          <p className="text-[11px] text-muted-foreground mt-1">
            ({sortedProducts.length} produtos)
          </p>
        </div>

        {/* Filter & Sort Bar */}
        <section className="sticky top-0 z-40 bg-background border-b border-border">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Grid View Toggle */}
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setGridColumns(1)}
                className={`p-1 transition-colors ${gridColumns === 1 ? 'text-foreground' : 'text-muted-foreground'}`}
                aria-label="1 produto por linha"
                aria-pressed={gridColumns === 1}
              >
                <Square size={18} />
              </button>
              <button 
                onClick={() => setGridColumns(2)}
                className={`p-1 transition-colors ${gridColumns === 2 ? 'text-foreground' : 'text-muted-foreground'}`}
                aria-label="2 produtos por linha"
                aria-pressed={gridColumns === 2}
              >
                <LayoutGrid size={18} />
              </button>
            </div>

            {/* Filter Button */}
            <button 
              onClick={() => setShowFilters(true)}
              className="flex items-center gap-2 text-[11px] font-medium"
              aria-label="Abrir filtros"
            >
              <SlidersHorizontal size={16} />
              <span>Filtrar e ordenar</span>
            </button>

            {/* Sort Dropdown Trigger */}
            <div className="relative" data-sort-dropdown>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSort(!showSort);
                }}
                className="p-1"
                aria-label="Ordenar produtos"
                aria-expanded={showSort}
              >
                <ChevronDown size={16} className={`transition-transform ${showSort ? 'rotate-180' : ''}`} />
              </button>

              {/* Sort Dropdown */}
              {showSort && (
                <div className="absolute right-0 top-full mt-1 bg-background border border-border shadow-lg z-50 min-w-[160px]">
                  {sortOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value);
                        setShowSort(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-[11px] lowercase hover:bg-muted transition-colors ${
                        sortBy === option.value ? 'font-medium bg-muted/50' : ''
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="px-2 py-4 md:px-4">
          {sortedProducts.length > 0 ? (
            <div 
              className={`grid gap-1 md:gap-4 transition-opacity duration-200 ${
                isInitialLoad ? 'opacity-0' : 'opacity-100'
              } ${gridColumns === 1 ? 'grid-cols-1' : 'grid-cols-2'} md:grid-cols-4`}
            >
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} showAddToCart={false} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <h2 className="text-lg font-serif font-medium text-foreground mb-2">Em breve</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Estamos preparando nosso catálogo de produtos.
              </p>
              <Link to="/" className="text-sm underline">
                voltar para a página inicial
              </Link>
            </div>
          )}
        </section>

        {/* Infinite Scroll Sentinel */}
        {sortedProducts.length > 0 && (
          <div className="flex flex-col items-center pb-8 gap-3">
            {hasMoreProducts ? (
              <div ref={loadMoreRef} className="py-4 min-h-[60px]">
                {isLoading && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
                    <span>carregando...</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4">
                você viu todos os {sortedProducts.length} produtos
              </p>
            )}
          </div>
        )}
      </main>

      {/* Filter Drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Filtros">
          <div 
            className="absolute inset-0 bg-black/50 transition-opacity" 
            onClick={() => setShowFilters(false)}
            aria-hidden="true"
          />
          <div className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-background animate-slide-in-left">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="text-sm font-semibold uppercase tracking-wider">Filtrar</span>
              <button 
                onClick={() => setShowFilters(false)} 
                className="p-1"
                aria-label="Fechar filtros"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto h-[calc(100vh-120px)]">
              {/* Category Filter */}
              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">Categoria</h3>
                <div className="space-y-2">
                  <Link
                    to="/colecao"
                    onClick={() => setShowFilters(false)}
                    className={`block py-2 text-sm transition-colors ${
                      !categoria
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    todos os produtos
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.key}
                      to={`/colecao?categoria=${cat.key}`}
                      onClick={() => setShowFilters(false)}
                      className={`block py-2 text-sm transition-colors ${
                        categoria === cat.key
                          ? 'font-medium text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {cat.label} {cat.count > 0 && `(${cat.count})`}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">Preço</h3>
                <div className="space-y-2">
                  {['até R$ 100', 'R$ 100 - R$ 200', 'R$ 200 - R$ 500', 'acima de R$ 500'].map((range) => (
                    <label key={range} className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                      <input type="checkbox" className="rounded border-border" />
                      {range}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-background border-t border-border">
              <button 
                onClick={() => setShowFilters(false)}
                className="w-full py-3 bg-foreground text-background text-xs font-semibold uppercase tracking-wider rounded-full"
              >
                aplicar filtros
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Collection;
