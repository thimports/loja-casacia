import DOMPurify from 'dompurify';
import { cn } from "@/lib/utils";
import fotoDescricao from '@/assets/fotodescricao.jpeg';

interface HtmlDescriptionProps {
  html: string | null | undefined;
  className?: string;
}

export const HtmlDescription = ({ html, className }: HtmlDescriptionProps) => {
  if (!html) {
    return (
      <p className="text-sm text-muted-foreground">
        Produto de alta qualidade, desenvolvido com materiais selecionados para garantir durabilidade e conforto.
      </p>
    );
  }
  
  // Sanitize HTML to prevent XSS attacks
  const sanitizedHtml = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'div', 'span', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'style', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });

  // Substituir imagem do Shopify pela imagem local fotodescricao
  const processedHtml = sanitizedHtml.replace(
    /https:\/\/cdn\.shopify\.com\/s\/files\/1\/0792\/2558\/5910\/files\/COMPRE1LEVE2_2\.svg\?v=1770053002/g,
    fotoDescricao
  );
  
  return (
    <div 
      className={cn("product-description", className)}
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
};
