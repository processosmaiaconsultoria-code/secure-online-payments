CREATE OR REPLACE FUNCTION public.process_asaas_order_event(
  p_event_id text,
  p_order_id uuid,
  p_payment_id text,
  p_installment_id text,
  p_payment_status text,
  p_original_value numeric,
  p_value numeric
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.course_orders%rowtype;
  v_amount numeric;
  v_installment_id text := nullif(p_installment_id, '');
BEGIN
  IF p_event_id IS NULL OR length(p_event_id) < 1 THEN
    RAISE EXCEPTION 'Event id is required';
  END IF;

  IF EXISTS (SELECT 1 FROM public.asaas_payment_events WHERE id = p_event_id) THEN
    RETURN false;
  END IF;

  SELECT * INTO v_order FROM public.course_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF p_payment_status IN ('RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH', 'AWAITING_CHARGEBACK_REVERSAL') THEN
    IF v_order.asaas_installment_id IS NOT NULL OR v_installment_id IS NOT NULL THEN
      IF v_order.asaas_installment_id IS NOT NULL AND v_installment_id IS DISTINCT FROM v_order.asaas_installment_id THEN
        RAISE EXCEPTION 'Installment does not match order';
      END IF;
    ELSE
      v_amount := coalesce(nullif(p_original_value, 0), nullif(p_value, 0));
      IF v_amount IS NULL OR v_amount <> v_order.total_amount THEN
        RAISE EXCEPTION 'Payment amount does not match order';
      END IF;
    END IF;

    UPDATE public.course_orders
    SET status = 'paid',
        asaas_payment_id = p_payment_id,
        asaas_installment_id = coalesce(asaas_installment_id, v_installment_id),
        paid_at = coalesce(paid_at, now()),
        updated_at = now()
    WHERE id = p_order_id AND status IN ('pending', 'disputed');
  ELSIF p_payment_status = 'REFUNDED' THEN
    UPDATE public.course_orders
    SET status = 'refunded', asaas_payment_id = p_payment_id, updated_at = now()
    WHERE id = p_order_id;
  ELSIF p_payment_status IN ('CHARGEBACK_REQUESTED', 'CHARGEBACK_DISPUTE') THEN
    UPDATE public.course_orders
    SET status = 'disputed', asaas_payment_id = p_payment_id, updated_at = now()
    WHERE id = p_order_id AND status <> 'refunded';
  ELSIF p_payment_status = 'DELETED' THEN
    UPDATE public.course_orders
    SET status = 'cancelled', asaas_payment_id = p_payment_id, updated_at = now()
    WHERE id = p_order_id AND status = 'pending';
  END IF;

  INSERT INTO public.asaas_payment_events (id, order_id, event_type)
  VALUES (p_event_id, p_order_id, p_payment_status);

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.process_asaas_order_event(text, uuid, text, text, text, numeric, numeric) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_asaas_order_event(text, uuid, text, text, text, numeric, numeric) TO service_role;