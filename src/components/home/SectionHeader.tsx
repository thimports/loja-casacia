import { Link } from "react-router-dom";

interface SectionHeaderProps {
  title: string;
  href?: string;
  linkText?: string;
}

export const SectionHeader = ({ 
  title, 
  href = "/colecao", 
  linkText = "Ver todos" 
}: SectionHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-4 md:mb-6">
      <div>
        <h2 className="text-lg md:text-xl font-semibold text-[#1a1a1a]">
          {title}
        </h2>
        <div className="w-full h-[3px] bg-[#D4A855] mt-1 rounded-full" />
      </div>
      <Link 
        to={href} 
        className="text-[#D4A855] text-sm font-medium hover:underline"
      >
        {linkText}
      </Link>
    </div>
  );
};
