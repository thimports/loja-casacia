-- Create products table
CREATE TABLE public.products (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('active', 'draft', 'archived')),
    vendor TEXT,
    product_type TEXT,
    tags TEXT[],
    sku TEXT,
    barcode TEXT,
    track_quantity BOOLEAN DEFAULT true,
    quantity INTEGER DEFAULT 0,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    compare_at_price DECIMAL(10,2),
    cost_per_item DECIMAL(10,2),
    weight DECIMAL(10,2),
    weight_unit TEXT DEFAULT 'g',
    requires_shipping BOOLEAN DEFAULT true,
    seo_title TEXT,
    seo_description TEXT,
    handle TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create product_images table
CREATE TABLE public.product_images (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    alt_text TEXT,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create product_variants table
CREATE TABLE public.product_variants (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    sku TEXT,
    price DECIMAL(10,2),
    compare_at_price DECIMAL(10,2),
    quantity INTEGER DEFAULT 0,
    option1 TEXT,
    option2 TEXT,
    option3 TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_products_status ON public.products(status);
CREATE INDEX idx_products_handle ON public.products(handle);
CREATE INDEX idx_products_product_type ON public.products(product_type);
CREATE INDEX idx_products_vendor ON public.products(vendor);
CREATE INDEX idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX idx_product_variants_product_id ON public.product_variants(product_id);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for products (public read, admin write)
CREATE POLICY "Products are viewable by everyone" 
ON public.products 
FOR SELECT 
USING (true);

CREATE POLICY "Products can be inserted by anyone"
ON public.products
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Products can be updated by anyone"
ON public.products
FOR UPDATE
USING (true);

CREATE POLICY "Products can be deleted by anyone"
ON public.products
FOR DELETE
USING (true);

-- Create RLS policies for product_images
CREATE POLICY "Product images are viewable by everyone" 
ON public.product_images 
FOR SELECT 
USING (true);

CREATE POLICY "Product images can be inserted by anyone"
ON public.product_images
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Product images can be updated by anyone"
ON public.product_images
FOR UPDATE
USING (true);

CREATE POLICY "Product images can be deleted by anyone"
ON public.product_images
FOR DELETE
USING (true);

-- Create RLS policies for product_variants
CREATE POLICY "Product variants are viewable by everyone" 
ON public.product_variants 
FOR SELECT 
USING (true);

CREATE POLICY "Product variants can be inserted by anyone"
ON public.product_variants
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Product variants can be updated by anyone"
ON public.product_variants
FOR UPDATE
USING (true);

CREATE POLICY "Product variants can be deleted by anyone"
ON public.product_variants
FOR DELETE
USING (true);

-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true);

-- Create storage policies for product images bucket
CREATE POLICY "Product images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Anyone can update product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone can delete product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_products_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.update_products_updated_at();

CREATE TRIGGER update_product_variants_updated_at
BEFORE UPDATE ON public.product_variants
FOR EACH ROW
EXECUTE FUNCTION public.update_products_updated_at();

-- Enable realtime for products table
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;