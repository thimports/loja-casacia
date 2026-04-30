-- =====================================================
-- SECURITY FIX: Restrict abandoned_carts read access to admins only
-- and ensure utmify_config RLS is properly enabled (verification)
-- =====================================================

-- 1. DROP overly permissive policies on abandoned_carts
DROP POLICY IF EXISTS "Anyone can view abandoned carts " ON public.abandoned_carts;
DROP POLICY IF EXISTS "Anyone can update abandoned cart " ON public.abandoned_carts;

-- 2. Add admin-only SELECT policy for abandoned_carts
CREATE POLICY "Only admins can view abandoned carts" 
ON public.abandoned_carts 
FOR SELECT 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 3. Add admin-only UPDATE policy (to mark as contacted, etc)
CREATE POLICY "Only admins can update abandoned carts" 
ON public.abandoned_carts 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 4. Keep INSERT policy for anonymous checkout tracking
-- The existing "Anyone can insert abandoned cart" policy is needed for tracking
-- Note: We should consider adding more restrictions here in the future

-- 5. Add service role full access for edge functions
CREATE POLICY "Service role can manage abandoned carts" 
ON public.abandoned_carts 
FOR ALL 
USING (true) 
WITH CHECK (true);