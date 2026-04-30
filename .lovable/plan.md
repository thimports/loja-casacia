
# Plano: Corrigir Seção de Bandeiras de Pagamento no Desktop

## Problema

A seção de bandeiras de pagamento adicionada no desktop está usando um código **diferente** do mobile:
- SVG do ícone diferente
- URLs das imagens das bandeiras diferentes

## Solução

Substituir o código adicionado no desktop (linhas 656-685) pelo **mesmo código exato** que está no mobile (linhas 347-371), garantindo consistência visual.

### Diferenças a corrigir:

| Elemento | Mobile (correto) | Desktop (incorreto) |
|----------|------------------|---------------------|
| SVG Ícone | 3 paths (cartão + cifrão) | 1 path com gradient |
| Amex | Shopify CDN | Cloudinary |
| Boleto | Shopify CDN | Cloudinary |
| Mastercard | Shopify CDN | Cloudinary |
| Visa | Shopify CDN | Cloudinary |
| Elo | Shopify CDN | Cloudinary |
| PIX | Shopify CDN | Shopify (diferente) |

### Arquivo
`src/pages/ProductPage.tsx`

### Mudança
Linhas 656-685 serão substituídas pelo código idêntico ao mobile:

```tsx
{/* Seção de Bandeiras de Pagamento */}
<div className="mb-6">
  {/* Parte Superior - Ícone + Texto */}
  <div className="flex items-center justify-center gap-3 mb-3">
    <svg viewBox="0 0 488.636 488.636" className="w-10 h-10 flex-shrink-0">
      <path fill="#d19950" d="M384.936,125.936c7.1,0,9.1-9.6,2.7-12.5l-249.9-110.8..." />
      <path fill="#404040" d="M450.336,153.136h-303.1c-16.9,0-30.6,13.7-30.6,30.6..." />
      <path fill="#d19950" d="M298.836,331.436c-43.4,0-78.6,35.2-78.6,78.6..." />
    </svg>
    <p className="text-sm leading-tight">
      Parcele suas compras<br/>
      <span className="font-bold text-[#d19950]">nas melhores bandeiras</span>
    </p>
  </div>
  
  {/* Parte Inferior - Ícones das Bandeiras */}
  <div className="flex items-center justify-center gap-2">
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/amex.svg" alt="Amex" className="h-6" />
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/boleto.svg" alt="Boleto" className="h-6" />
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/mastercard.svg" alt="Mastercard" className="h-6" />
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/visa.svg" alt="Visa" className="h-6" />
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/elo.svg" alt="Elo" className="h-6" />
    <img src="https://cdn.shopify.com/s/files/1/0590/0963/0400/t/4/assets/icon-pix.png" alt="PIX" className="h-6" />
  </div>
</div>
```

## Resultado

Mobile e desktop terão exatamente a mesma aparência visual na seção de bandeiras de pagamento.
