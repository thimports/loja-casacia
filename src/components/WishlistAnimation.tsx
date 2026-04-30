import { useWishlist } from "@/contexts/WishlistContext";
import { useEffect, useState } from "react";

export const WishlistAnimation = () => {
  const { animatingProduct } = useWishlist();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (animatingProduct) {
      // Start from center of screen
      setPosition({ 
        x: window.innerWidth / 2 - 30, 
        y: window.innerHeight / 2 
      });
      setIsAnimating(true);

      // Animate to heart icon position (top right area)
      const timer = setTimeout(() => {
        setPosition({ 
          x: window.innerWidth - 120, 
          y: 70 
        });
      }, 50);

      // Clean up animation
      const cleanupTimer = setTimeout(() => {
        setIsAnimating(false);
      }, 700);

      return () => {
        clearTimeout(timer);
        clearTimeout(cleanupTimer);
      };
    }
  }, [animatingProduct]);

  if (!animatingProduct || !isAnimating) return null;

  return (
    <div
      className="fixed z-[200] pointer-events-none transition-all duration-700 ease-out"
      style={{
        left: position.x,
        top: position.y,
        transform: position.y < 100 ? "scale(0.3)" : "scale(1)",
        opacity: position.y < 100 ? 0 : 1,
      }}
    >
      <div className="w-16 h-20 rounded-lg overflow-hidden shadow-2xl bg-white">
        <img
          src={animatingProduct.image}
          alt={animatingProduct.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div 
        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-ping"
      >
        <svg 
          width="14" 
          height="14" 
          viewBox="0 0 24 24" 
          fill="white" 
          stroke="white"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </div>
    </div>
  );
};
