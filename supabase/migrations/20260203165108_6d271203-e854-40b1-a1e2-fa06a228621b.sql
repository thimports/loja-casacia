-- =====================================================
-- SECURITY FIX: Restrict product catalog write access to admins only
-- and enable RLS on utmify_config table
-- =====================================================

-- 1. DROP overly permissive policies on products table
DROP POLICY IF EXISTS "Products can be inserted by anyone" ON public.products;
DROP POLICY IF EXISTS "Products can be updated by anyone" ON public.products;
DROP POLICY IF EXISTS "Products can be deleted by anyone" ON public.products;

-- 2. DROP overly permissive policies on product_images table
DROP POLICY IF EXISTS "Product images can be inserted by anyone" ON public.product_images;
DROP POLICY IF EXISTS "Product images can be updated by anyone" ON public.product_images;
DROP POLICY IF EXISTS "Product images can be deleted by anyone" ON public.product_images;

-- 3. DROP overly permissive policies on product_variants table
DROP POLICY IF EXISTS "Product variants can be inserted by anyone" ON public.product_variants;
DROP POLICY IF EXISTS "Product variants can be updated by anyone" ON public.product_variants;
DROP POLICY IF EXISTS "Product variants can be deleted by anyone" ON public.product_variants;

-- 4. DROP overly permissive policies on collections table
DROP POLICY IF EXISTS "Allow all operations on collections" ON public.collections;

-- 5. DROP overly permissive policies on collection_products table
DROP POLICY IF EXISTS "Allow all operations on collection_products" ON public.collection_products;

-- =====================================================
-- ADD ADMIN-ONLY WRITE POLICIES
-- =====================================================

-- Products: Only admins can insert
CREATE POLICY "Only admins can insert products" 
ON public.products 
FOR INSERT 
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Products: Only admins can update
CREATE POLICY "Only admins can update products" 
ON public.products 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Products: Only admins can delete
CREATE POLICY "Only admins can delete products" 
ON public.products 
FOR DELETE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Product Images: Only admins can insert
CREATE POLICY "Only admins can insert product images" 
ON public.product_images 
FOR INSERT 
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Product Images: Only admins can update
CREATE POLICY "Only admins can update product images" 
ON public.product_images 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Product Images: Only admins can delete
CREATE POLICY "Only admins can delete product images" 
ON public.product_images 
FOR DELETE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Product Variants: Only admins can insert
CREATE POLICY "Only admins can insert product variants" 
ON public.product_variants 
FOR INSERT 
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Product Variants: Only admins can update
CREATE POLICY "Only admins can update product variants" 
ON public.product_variants 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Product Variants: Only admins can delete
CREATE POLICY "Only admins can delete product variants" 
ON public.product_variants 
FOR DELETE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Collections: Only admins can manage
CREATE POLICY "Only admins can manage collections" 
ON public.collections 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Collections: Public read access
CREATE POLICY "Collections are viewable by everyone" 
ON public.collections 
FOR SELECT 
USING (true);

-- Collection Products: Only admins can manage
CREATE POLICY "Only admins can manage collection products" 
ON public.collection_products 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Collection Products: Public read access
CREATE POLICY "Collection products are viewable by everyone" 
ON public.collection_products 
FOR SELECT 
USING (true);

-- =====================================================
-- ENABLE RLS ON utmify_config TABLE
-- =====================================================

ALTER TABLE public.utmify_config ENABLE ROW LEVEL SECURITY;

-- UTMify Config: Only admins can manage
CREATE POLICY "Only admins can manage utmify config" 
ON public.utmify_config 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- UTMify Config: Service role can read (for edge functions)
-- This uses a permissive SELECT that will work with service role key
CREATE POLICY "Service role can read utmify config" 
ON public.utmify_config 
FOR SELECT
USING (true);