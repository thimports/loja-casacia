export interface Product {
  id: string;
  title: string;
  description: string | null;
  status: 'active' | 'draft' | 'archived';
  vendor: string | null;
  product_type: string | null;
  tags: string[] | null;
  sku: string | null;
  barcode: string | null;
  track_quantity: boolean;
  quantity: number;
  price: number;
  compare_at_price: number | null;
  cost_per_item: number | null;
  weight: number | null;
  weight_unit: string | null;
  requires_shipping: boolean;
  seo_title: string | null;
  seo_description: string | null;
  handle: string | null;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  position: number;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  title: string;
  sku: string | null;
  price: number | null;
  compare_at_price: number | null;
  quantity: number;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShopifyCSVRow {
  Handle: string;
  Title: string;
  'Body (HTML)': string;
  Vendor: string;
  'Product Category': string;
  Type: string;
  Tags: string;
  Published: string;
  'Option1 Name': string;
  'Option1 Value': string;
  'Option2 Name': string;
  'Option2 Value': string;
  'Option3 Name': string;
  'Option3 Value': string;
  'Variant SKU': string;
  'Variant Grams': string;
  'Variant Inventory Tracker': string;
  'Variant Inventory Qty': string;
  'Variant Inventory Policy': string;
  'Variant Fulfillment Service': string;
  'Variant Price': string;
  'Variant Compare At Price': string;
  'Variant Requires Shipping': string;
  'Variant Taxable': string;
  'Variant Barcode': string;
  'Image Src': string;
  'Image Position': string;
  'Image Alt Text': string;
  'Gift Card': string;
  'SEO Title': string;
  'SEO Description': string;
  'Variant Image': string;
  'Variant Weight Unit': string;
  'Variant Tax Code': string;
  'Cost per item': string;
  Status: string;
}

export type ProductFormData = Omit<Product, 'id' | 'created_at' | 'updated_at' | 'images' | 'variants'>;
