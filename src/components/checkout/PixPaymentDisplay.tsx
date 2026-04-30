import { useState, useEffect, useRef } from "react";
import { Copy, Check, Upload, ImageIcon, X, FileText, User, Mail, Phone, MapPin, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useCheckout } from "@/contexts/CheckoutContext";
import { useCart } from "@/contexts/CartContext";
import { CheckoutFooter } from "./CheckoutFooter";
import amaleLogo from "@/assets/logo-amale-new.png";

interface PixPaymentDisplayProps {
  pixCode: string;
  expirationMinutes?: number;
  onConfirmPayment: () => void;
  orderId: string;
}

export const PixPaymentDisplay = ({
  pixCode,
  expirationMinutes = 30,
  onConfirmPayment,
  orderId,
}: PixPaymentDisplayProps) => {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(expirationMinutes * 60);
  const [isExpired, setIsExpired] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { shippingCost, couponDiscount, customerData, addressData } = useCheckout();
  const { totalPrice, items } = useCart();
  
  // PIX discount
  const PIX_DISCOUNT_PERCENT = 5;
  const pixDiscountValue = (totalPrice * PIX_DISCOUNT_PERCENT) / 100;
  const discountAmount = couponDiscount ? (totalPrice * couponDiscount) / 100 : 0;
  const finalTotal = totalPrice + shippingCost - discountAmount - pixDiscountValue;
  
  // Generate QR Code dynamically
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(pixCode)}`;

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setIsExpired(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      setCopied(true);
      toast.success("Código PIX copiado!");
      
      // Track that PIX was copied
      await supabase
        .from('transactions')
        .update({ pix_copied: true })
        .eq('order_id', orderId);
      
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast.error("Erro ao copiar código");
    }
  };

  const ALLOWED_TYPES = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const isImageFile = (type: string) => type.startsWith('image/');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error("Por favor, selecione uma imagem ou documento (PDF, DOC, DOCX)");
        return;
      }
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("O arquivo deve ter no máximo 10MB");
        return;
      }
      setReceiptFile(file);
      if (isImageFile(file.type)) {
        setReceiptPreview(URL.createObjectURL(file));
      } else {
        setReceiptPreview(null);
      }
    }
  };

  const handleRemoveReceipt = () => {
    setReceiptFile(null);
    if (receiptPreview) {
      URL.revokeObjectURL(receiptPreview);
      setReceiptPreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadReceipt = async () => {
    if (!receiptFile) return;

    setIsUploading(true);
    try {
      const fileExt = receiptFile.name.split('.').pop();
      const fileName = `${orderId}-${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(fileName, receiptFile);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('payment-receipts')
        .getPublicUrl(fileName);

      const receiptUrl = urlData.publicUrl;

      // Update transaction with receipt URL and mark as paid
      await supabase
        .from('transactions')
        .update({ 
          receipt_url: receiptUrl,
          status: 'paid',
          paid_at: new Date().toISOString()
        })
        .eq('order_id', orderId);

      setUploadedReceiptUrl(receiptUrl);
      toast.success("Comprovante enviado! Pagamento confirmado.");
    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Erro ao enviar comprovante");
    } finally {
      setIsUploading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (isExpired) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-6">
        <div className="bg-card rounded-xl p-6 max-w-sm w-full text-center shadow-sm border border-border">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⏰</span>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">PIX Expirado</h3>
          <p className="text-sm text-muted-foreground">
            O tempo para pagamento expirou. Por favor, realize uma nova compra.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30" ref={containerRef}>
      {/* Header */}
      <header className="bg-card border-b border-border py-4">
        <div className="max-w-lg mx-auto px-4 flex justify-center">
          <Link to="/colecao">
            <img src={amaleLogo} alt="Amalê" className="h-8" />
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {/* Urgency Header */}
        <div className="text-center space-y-1">
          <h1 className="text-base font-semibold text-foreground">
            Já é quase seu...
          </h1>
          <p className="text-[10px] text-muted-foreground whitespace-nowrap">
            Pague seu pix dentro de <span className="font-bold text-foreground">{formatTime(timeLeft)}</span> para garantir sua compra.
          </p>
        </div>

        {/* QR Code */}
        <div className="bg-card rounded-lg border border-border p-3 flex flex-col items-center">
          <p className="text-[10px] text-muted-foreground mb-2">Aponte a câmera do seu celular</p>
          <div className="bg-white p-1.5 rounded-md border border-border">
            <img
              src={qrCodeImageUrl}
              alt="QR Code PIX"
              className="w-28 h-28 object-contain"
            />
          </div>
        </div>

        {/* Status indicator - moved below QR code */}
        <div className="flex items-center justify-center gap-2">
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-full px-3 py-1.5 flex items-center gap-2">
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">Aguardando pagamento</span>
            <div className="flex gap-0.5">
              <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />
              <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse [animation-delay:150ms]" />
              <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse [animation-delay:300ms]" />
            </div>
          </div>
        </div>

        {/* PIX Code Field - clickable to copy */}
        <button
          onClick={handleCopyCode}
          className="w-full bg-card rounded-lg border border-border p-2 hover:border-accent transition-colors cursor-pointer group"
        >
          <p className="text-[9px] text-muted-foreground text-center truncate px-1 font-mono group-hover:text-foreground transition-colors">
            {pixCode.length > 50 ? `${pixCode.substring(0, 50)}...` : pixCode}
          </p>
        </button>

        {/* Copy Button */}
        <button
          onClick={handleCopyCode}
          className={cn(
            "w-full py-2.5 rounded-full font-semibold text-xs flex items-center justify-center gap-2 transition-all",
            copied 
              ? "bg-accent text-accent-foreground" 
              : "bg-accent text-accent-foreground hover:bg-accent/90"
          )}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Código copiado!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copiar código pix
            </>
          )}
        </button>

        {/* PIX Value - below button */}
        <p className="text-center text-xs text-muted-foreground">
          Valor do Pix: <span className="font-bold text-foreground">{formatCurrency(finalTotal)}</span>
        </p>

        {/* Instructions */}
        <div className="bg-card rounded-lg border border-border p-3 space-y-2">
          <h3 className="text-xs font-semibold text-foreground">Como pagar o pix:</h3>
          
          <div className="space-y-1.5">
            {[
              "Clique em copiar o código PIX, logo acima",
              "Acesse o app do seu banco",
              "Vá até a opção PIX",
              "Escolha a opção \"COPIA E COLA\"",
              "Insira o código copiado e finalize seu pagamento"
            ].map((instruction, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center flex-shrink-0 text-[8px] font-bold">
                  {index + 1}
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">{instruction}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Receipt Upload Section */}
        <div className="bg-card rounded-lg border border-border p-3 space-y-2">
          <h3 className="text-xs font-semibold text-foreground">Enviar comprovante de pagamento</h3>
          <p className="text-[10px] text-muted-foreground">
            Após realizar o pagamento, envie o comprovante para agilizar a confirmação do seu pedido.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileSelect}
            className="hidden"
          />

          {!receiptFile && !uploadedReceiptUrl && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 border-2 border-dashed border-border rounded-lg hover:border-accent transition-colors flex flex-col items-center gap-1.5 group"
            >
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-accent/10 transition-colors">
                <Upload className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
              </div>
              <span className="text-xs text-muted-foreground group-hover:text-foreground">
                Clique para selecionar um arquivo
              </span>
              <span className="text-[10px] text-muted-foreground">Imagens ou PDF até 10MB</span>
            </button>
          )}

          {receiptFile && !uploadedReceiptUrl && (
            <div className="space-y-2">
              <div className="relative rounded-md overflow-hidden border border-border">
                {receiptPreview ? (
                  <img
                    src={receiptPreview}
                    alt="Preview do comprovante"
                    className="w-full h-28 object-cover"
                  />
                ) : (
                  <div className="w-full h-28 bg-muted flex flex-col items-center justify-center gap-1.5">
                    <FileText className="w-8 h-8 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground truncate max-w-[80%]">
                      {receiptFile.name}
                    </span>
                  </div>
                )}
                <button
                  onClick={handleRemoveReceipt}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <button
                onClick={handleUploadReceipt}
                disabled={isUploading}
                className="w-full py-2.5 rounded-full bg-accent text-accent-foreground font-semibold text-xs hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    Enviar comprovante
                  </>
                )}
              </button>
            </div>
          )}

          {uploadedReceiptUrl && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 p-2 bg-accent/10 rounded-md border border-accent/20">
                <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center">
                  <Check className="w-3 h-3 text-accent-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground">Comprovante enviado!</p>
                  <p className="text-[10px] text-muted-foreground">Aguarde a confirmação do pagamento.</p>
                </div>
              </div>
              <div className="relative rounded-md overflow-hidden border border-border">
                <img
                  src={uploadedReceiptUrl}
                  alt="Comprovante enviado"
                  className="w-full h-24 object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-foreground/5 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Customer & Order Details Label */}
        <div className="bg-card rounded-lg border border-border p-3 space-y-3">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
              <Package className="w-3 h-3 text-primary" />
            </div>
            <h3 className="text-xs font-semibold text-foreground">Dados do Pedido</h3>
            <span className="ml-auto text-[10px] text-muted-foreground font-mono">#{orderId.slice(0, 8)}</span>
          </div>

          {/* Customer Info */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <User className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              <span className="text-[10px] text-foreground truncate">
                {customerData.firstName} {customerData.lastName}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              <span className="text-[10px] text-foreground truncate">{customerData.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              <span className="text-[10px] text-foreground">{customerData.phone}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0 mt-0.5" />
              <span className="text-[10px] text-foreground leading-relaxed">
                {addressData.street}, {addressData.number}
                {addressData.complement && ` - ${addressData.complement}`}
                <br />
                {addressData.neighborhood}, {addressData.city} - {addressData.state}
                <br />
                CEP: {addressData.cep}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-border" />

          {/* Order Items */}
          <div className="space-y-2">
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Itens do Pedido</p>
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2 bg-muted/30 rounded-md p-1.5">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-8 h-8 rounded object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium text-foreground truncate">{item.product.name}</p>
                  <p className="text-[9px] text-muted-foreground">
                    Tam: {item.size} • Qtd: {item.quantity}
                  </p>
                </div>
                <span className="text-[10px] font-medium text-foreground">
                  {formatCurrency(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <CheckoutFooter />
    </div>
  );
};
