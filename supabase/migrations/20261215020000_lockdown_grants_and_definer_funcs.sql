-- Revoke direct RPC execution of trigger functions from API roles
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_user_privilege_escalation() FROM PUBLIC, anon, authenticated;

-- Move is_admin() into a private schema not exposed by PostgREST / GraphQL
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = (SELECT auth.uid())
      AND role = 'ADMIN'
      AND status = 'ACTIVE'
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.prevent_user_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.status IS DISTINCT FROM OLD.status) THEN
    IF (SELECT auth.role()) NOT IN ('service_role', 'postgres') AND NOT private.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized modification of role or status';
    END IF;
  END IF;
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Users view own profile or admin" ON public.users;
DROP POLICY IF EXISTS "Users update own profile or admin" ON public.users;
CREATE POLICY "Users view own profile or admin" ON public.users
  FOR SELECT USING ((SELECT auth.uid()) = id OR private.is_admin());
CREATE POLICY "Users update own profile or admin" ON public.users
  FOR UPDATE USING ((SELECT auth.uid()) = id OR private.is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR private.is_admin());

DROP POLICY IF EXISTS "Admins manage menu categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Admins insert menu categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Admins update menu categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Admins delete menu categories" ON public.menu_categories;
CREATE POLICY "Admins insert menu categories" ON public.menu_categories
  FOR INSERT WITH CHECK (private.is_admin());
CREATE POLICY "Admins update menu categories" ON public.menu_categories
  FOR UPDATE USING (private.is_admin()) WITH CHECK (private.is_admin());
CREATE POLICY "Admins delete menu categories" ON public.menu_categories
  FOR DELETE USING (private.is_admin());

DROP POLICY IF EXISTS "Admins manage menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Admins insert menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Admins update menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Admins delete menu items" ON public.menu_items;
CREATE POLICY "Admins insert menu items" ON public.menu_items
  FOR INSERT WITH CHECK (private.is_admin());
CREATE POLICY "Admins update menu items" ON public.menu_items
  FOR UPDATE USING (private.is_admin()) WITH CHECK (private.is_admin());
CREATE POLICY "Admins delete menu items" ON public.menu_items
  FOR DELETE USING (private.is_admin());

DROP POLICY IF EXISTS "Users read own orders or admin" ON public.orders;
DROP POLICY IF EXISTS "Admins update orders" ON public.orders;
CREATE POLICY "Users read own orders or admin" ON public.orders
  FOR SELECT USING ((SELECT auth.uid()) = user_id OR private.is_admin());
CREATE POLICY "Admins update orders" ON public.orders
  FOR UPDATE USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Users read own order items or admin" ON public.order_items;
CREATE POLICY "Users read own order items or admin" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = (SELECT auth.uid()) OR private.is_admin()))
  );

DROP POLICY IF EXISTS "Users read own payments or admin" ON public.payments;
DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
DROP POLICY IF EXISTS "Admins insert payments" ON public.payments;
DROP POLICY IF EXISTS "Admins update payments" ON public.payments;
DROP POLICY IF EXISTS "Admins delete payments" ON public.payments;
CREATE POLICY "Users read own payments or admin" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = (SELECT auth.uid()) OR private.is_admin()))
  );
CREATE POLICY "Admins insert payments" ON public.payments
  FOR INSERT WITH CHECK (private.is_admin());
CREATE POLICY "Admins update payments" ON public.payments
  FOR UPDATE USING (private.is_admin()) WITH CHECK (private.is_admin());
CREATE POLICY "Admins delete payments" ON public.payments
  FOR DELETE USING (private.is_admin());

DROP POLICY IF EXISTS "Users read own reservations or admin" ON public.reservations;
DROP POLICY IF EXISTS "Admins manage reservations" ON public.reservations;
DROP POLICY IF EXISTS "Admins update reservations" ON public.reservations;
CREATE POLICY "Users read own reservations or admin" ON public.reservations
  FOR SELECT USING ((SELECT auth.uid()) = user_id OR private.is_admin());
CREATE POLICY "Admins update reservations" ON public.reservations
  FOR UPDATE USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins manage inventory" ON public.inventory_items;
CREATE POLICY "Admins manage inventory" ON public.inventory_items
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP FUNCTION IF EXISTS public.is_admin();

-- Revoke anon access from all non-public tables
REVOKE ALL ON TABLE public.users, public.carts, public.cart_items, public.orders, public.order_items, public.payments, public.reservations, public.inventory_items FROM anon;
