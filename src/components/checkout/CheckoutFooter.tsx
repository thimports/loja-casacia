import { Lock, Phone, Mail } from "lucide-react";

export const CheckoutFooter = () => {
  return (
    <footer className="mt-8 py-6 border-t border-border bg-background">
      <div className="max-w-lg mx-auto px-4">
        {/* Security Badge */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="flex items-center gap-1.5 bg-accent/10 text-accent px-3 py-1.5 rounded-full">
            <Lock className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">100% SEGURO</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="flex items-center justify-center gap-1.5 mb-4">
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/flag-visa.svg" 
            alt="Visa" 
            className="h-5 w-auto opacity-60"
          />
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/flag-master.svg" 
            alt="Mastercard" 
            className="h-5 w-auto opacity-60"
          />
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/flag-elo.svg" 
            alt="Elo" 
            className="h-5 w-auto opacity-60"
          />
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/flag-amex.svg" 
            alt="Amex" 
            className="h-5 w-auto opacity-60"
          />
          <div className="flex items-center justify-center px-1.5 py-0.5 bg-accent/20 rounded text-accent text-[10px] font-bold h-5">
            PIX
          </div>
        </div>

        {/* Company Info */}
        <div className="text-center space-y-1.5 text-[10px] text-muted-foreground">
          <p className="font-medium">AMALÊ LTDA - CNPJ: 57.384.424/0001-14</p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <a href="mailto:contato@amale.com.br" className="flex items-center gap-1 hover:text-foreground transition-colors">
              <Mail className="w-3 h-3" />
              contato@amale.com.br
            </a>
            <a href="tel:0800123456" className="flex items-center gap-1 hover:text-foreground transition-colors">
              <Phone className="w-3 h-3" />
              0800 123 456
            </a>
          </div>
        </div>

        {/* Security Badges */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/security-100.svg" 
            alt="Site Seguro" 
            className="h-6 w-auto opacity-50"
          />
          <img 
            src="https://res.cloudinary.com/beleza-na-web/image/upload/f_svg,fl_progressive,q_auto:eco/v1/blz/assets-store/0.0.548/images/icons/security-google-icon.svg" 
            alt="Google Safe" 
            className="h-6 w-auto opacity-50"
          />
        </div>
      </div>
    </footer>
  );
};
