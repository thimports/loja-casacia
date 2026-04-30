import { Link } from "react-router-dom";
import { Heart, ArrowLeft, Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const Wishlist = () => {
  const { items, removeFromWishlist, totalItems } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (product: typeof items[0]) => {
    addToCart(product);
    toast.success("Produto adicionado à Sacola!");
  };

  const handleRemove = (productId: string) => {
    removeFromWishlist(productId);
    toast.success("Produto removido dos favoritos");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pb-24">
        {/* Breadcrumb */}
        <div className="px-4 py-3 border-b border-border">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowLeft size={16} />
            <span>voltar</span>
          </Link>
        </div>

        {/* Page Title */}
        <div className="px-4 py-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Heart size={20} className="text-red-500 fill-red-500" />
            <h1 className="text-lg font-semibold">Meus Favoritos</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {totalItems} {totalItems === 1 ? "produto" : "produtos"}
          </p>
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Heart size={48} strokeWidth={1} className="text-muted-foreground mb-4" />
            <h2 className="text-lg font-medium mb-2">Sua lista está vazia</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Adicione produtos aos favoritos clicando no coração nas páginas de produto
            </p>
            <Link to="/colecao">
              <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-none px-8">
                explorar coleção
              </Button>
            </Link>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-2 gap-[1px] bg-border">
            {items.map((product) => (
              <div key={product.id} className="bg-background">
                {/* Product Image */}
                <Link to={`/produto/${product.id}`} className="block relative">
                  <div className="aspect-[3/4] bg-muted">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {product.discount && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5">
                      -{product.discount}%
                    </span>
                  )}
                </Link>

                {/* Product Info */}
                <div className="p-3">
                  <Link to={`/produto/${product.id}`}>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                      Farm Rio
                    </p>
                    <h3 className="text-xs font-medium line-clamp-2 mb-2 min-h-[32px]">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Price */}
                  <div className="mb-3">
                    {product.originalPrice ? (
                      <>
                        <p className="text-[10px] text-foreground line-through">
                          R$ {product.originalPrice.toFixed(2).replace(".", ",")}
                        </p>
                        <p className="text-sm font-semibold text-[#22c55e]">
                          R$ {product.price.toFixed(2).replace(".", ",")}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-semibold text-[#22c55e]">
                        R$ {product.price.toFixed(2).replace(".", ",")}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      ou 10x de R$ {(product.price / 10).toFixed(2).replace(".", ",")}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAddToCart(product)}
                      className="flex-1 h-9 text-xs bg-foreground text-background hover:bg-foreground/90 rounded-none"
                    >
                      adicionar
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemove(product.id)}
                      className="h-9 w-9 rounded-none border-border"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
