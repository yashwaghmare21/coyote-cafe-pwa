-- Hardened RLS, privilege-escalation trigger, and auth.users sync trigger

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = auth.uid()
      AND role = 'ADMIN'
      AND status = 'ACTIVE'
  );
$$;

CREATE OR REPLACE FUNCTION public.prevent_user_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.status IS DISTINCT FROM OLD.status) THEN
    IF auth.role() NOT IN ('service_role', 'postgres') AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized modification of role or status';
    END IF;
  END IF;
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_user_privilege_escalation ON public.users;
CREATE TRIGGER trg_prevent_user_privilege_escalation
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.prevent_user_privilege_escalation();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email, phone, role, status)
  VALUES (
    new.id,
    COALESCE(NULLIF(trim(new.raw_user_meta_data->>'full_name'), ''), 'Guest'),
    new.email,
    COALESCE(NULLIF(trim(new.phone), ''), NULLIF(trim(new.raw_user_meta_data->>'phone'), '')),
    'CUSTOMER',
    'ACTIVE'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users view own profile or admin" ON public.users;
DROP POLICY IF EXISTS "Users insert own customer profile" ON public.users;
DROP POLICY IF EXISTS "Users update own profile or admin" ON public.users;

CREATE POLICY "Users view own profile or admin" ON public.users
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users insert own customer profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'CUSTOMER' AND status = 'ACTIVE');
CREATE POLICY "Users update own profile or admin" ON public.users
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Menu categories are readable" ON public.menu_categories;
DROP POLICY IF EXISTS "Admins manage menu categories" ON public.menu_categories;
CREATE POLICY "Menu categories are readable" ON public.menu_categories
  FOR SELECT USING (true);
CREATE POLICY "Admins manage menu categories" ON public.menu_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Menu items are readable" ON public.menu_items;
DROP POLICY IF EXISTS "Admins manage menu items" ON public.menu_items;
CREATE POLICY "Menu items are readable" ON public.menu_items
  FOR SELECT USING (true);
CREATE POLICY "Admins manage menu items" ON public.menu_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users manage own cart" ON public.carts;
CREATE POLICY "Users manage own cart" ON public.carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own cart items" ON public.cart_items;
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users read own orders or admin" ON public.orders;
DROP POLICY IF EXISTS "Active users create own orders" ON public.orders;
DROP POLICY IF EXISTS "Admins update orders" ON public.orders;
CREATE POLICY "Users read own orders or admin" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Active users create own orders" ON public.orders
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.status = 'ACTIVE')
  );
CREATE POLICY "Admins update orders" ON public.orders
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users read own order items or admin" ON public.order_items;
DROP POLICY IF EXISTS "Active users insert own order items" ON public.order_items;
CREATE POLICY "Users read own order items or admin" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Active users insert own order items" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users read own payments or admin" ON public.payments;
DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Users read own payments or admin" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users read own reservations or admin" ON public.reservations;
DROP POLICY IF EXISTS "Active users create own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Admins manage reservations" ON public.reservations;
CREATE POLICY "Users read own reservations or admin" ON public.reservations
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Active users create own reservations" ON public.reservations
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.status = 'ACTIVE')
  );
CREATE POLICY "Admins manage reservations" ON public.reservations
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Reviews are readable" ON public.reviews;
DROP POLICY IF EXISTS "Users manage own reviews" ON public.reviews;
CREATE POLICY "Reviews are readable" ON public.reviews
  FOR SELECT USING (true);
CREATE POLICY "Users manage own reviews" ON public.reviews
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins manage inventory" ON public.inventory_items;
CREATE POLICY "Admins manage inventory" ON public.inventory_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
