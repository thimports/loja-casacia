interface ShoppingBagIconProps {
  size?: number;
  className?: string;
}

export const ShoppingBagIcon = ({ size = 24, className = "" }: ShoppingBagIconProps) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Bag body */}
      <path 
        d="M4 7h16l-1.5 13H5.5L4 7z" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        fill="none"
      />
      {/* Bag handle */}
      <path 
        d="M8 7V5a4 4 0 0 1 8 0v2" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        fill="none"
      />
      {/* Circular accent */}
      <circle 
        cx="12" 
        cy="5" 
        r="2" 
        fill="hsl(var(--primary))"
      />
    </svg>
  );
};
