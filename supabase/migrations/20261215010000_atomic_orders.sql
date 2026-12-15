-- Single-transaction atomic order creation RPC with server-side price lookup

CREATE OR REPLACE FUNCTION public.create_order_with_items(
  p_type TEXT,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_is_active BOOLEAN;
  v_order_id UUID;
  v_total NUMERIC := 0;
  v_item JSONB;
  v_menu_id UUID;
  v_qty INTEGER;
  v_price NUMERIC;
  v_available BOOLEAN;
  v_resolved_items JSONB := '[]'::JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT (status = 'ACTIVE') INTO v_is_active
  FROM public.users
  WHERE id = v_user_id;

  IF NOT COALESCE(v_is_active, FALSE) THEN
    RAISE EXCEPTION 'Account is not active';
  END IF;

  IF p_type NOT IN ('DINE_IN', 'TAKEAWAY') THEN
    RAISE EXCEPTION 'Invalid order type';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 OR jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Invalid order items';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_menu_id := (v_item->>'id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    IF v_qty IS NULL OR v_qty < 1 OR v_qty > 50 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT price, is_available INTO v_price, v_available
    FROM public.menu_items
    WHERE id = v_menu_id;

    IF NOT FOUND OR NOT COALESCE(v_available, FALSE) THEN
      RAISE EXCEPTION 'One or more menu items are unavailable';
    END IF;

    v_total := v_total + (v_price * v_qty);
    v_resolved_items := v_resolved_items || jsonb_build_array(
      jsonb_build_object('menu_item_id', v_menu_id, 'quantity', v_qty, 'price_at_time', v_price)
    );
  END LOOP;

  INSERT INTO public.orders (user_id, status, type, total_amount)
  VALUES (v_user_id, 'PENDING', p_type, ROUND(v_total, 2))
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (order_id, menu_item_id, quantity, price_at_time)
  SELECT
    v_order_id,
    (elem->>'menu_item_id')::UUID,
    (elem->>'quantity')::INTEGER,
    (elem->>'price_at_time')::NUMERIC
  FROM jsonb_array_elements(v_resolved_items) AS elem;

  RETURN v_order_id;
END;
$$;
