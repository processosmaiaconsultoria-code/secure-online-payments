CREATE TABLE public.course_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded', 'disputed', 'cancelled')),
  status_token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_mobile_phone text NOT NULL,
  customer_cpf_cnpj text NOT NULL,
  partner_name text,
  voucher_used boolean NOT NULL DEFAULT false,
  billing_type text NOT NULL CHECK (billing_type IN ('PIX', 'CREDIT_CARD', 'BOLETO')),
  total_amount numeric(12,2) NOT NULL CHECK (total_amount >= 5),
  installment_count integer NOT NULL DEFAULT 1 CHECK (installment_count BETWEEN 1 AND 12),
  asaas_customer_id text,
  asaas_payment_id text UNIQUE,
  asaas_installment_id text,
  invoice_url text,
  bank_slip_url text,
  due_date date,
  last_status_check_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.course_orders TO service_role;
ALTER TABLE public.course_orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.course_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.course_orders(id) ON DELETE CASCADE,
  course_id text NOT NULL,
  course_title text NOT NULL,
  enrollment_size text NOT NULL CHECK (enrollment_size IN ('individual', 'couple')),
  meetings integer NOT NULL CHECK (meetings IN (4, 8)),
  participant_count integer NOT NULL CHECK (participant_count IN (1, 2)),
  unit_amount numeric(12,2) NOT NULL CHECK (unit_amount >= 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.course_order_items TO service_role;
ALTER TABLE public.course_order_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX course_order_items_order_id_idx ON public.course_order_items(order_id);
CREATE INDEX course_orders_status_created_idx ON public.course_orders(status, created_at DESC);

CREATE TABLE public.asaas_payment_events (
  id text PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES public.course_orders(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.asaas_payment_events TO service_role;
ALTER TABLE public.asaas_payment_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX asaas_payment_events_order_id_idx ON public.asaas_payment_events(order_id);

CREATE FUNCTION public.process_asaas_order_event(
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
    IF v_order.asaas_installment_id IS NOT NULL OR p_installment_id IS NOT NULL THEN
      IF v_order.asaas_installment_id IS NOT NULL AND p_installment_id IS DISTINCT FROM v_order.asaas_installment_id THEN
        RAISE EXCEPTION 'Installment does not match order';
      END IF;
    ELSE
      v_amount := coalesce(p_original_value, p_value);
      IF v_amount IS NULL OR v_amount <> v_order.total_amount THEN
        RAISE EXCEPTION 'Payment amount does not match order';
      END IF;
    END IF;

    UPDATE public.course_orders
    SET status = 'paid',
        asaas_payment_id = p_payment_id,
        asaas_installment_id = coalesce(asaas_installment_id, p_installment_id),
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