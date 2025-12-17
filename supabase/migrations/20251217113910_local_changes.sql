create type "public"."alternative_request_status" as enum ('pending', 'resolved');


  create table "public"."order_alternative_requests" (
    "id" uuid not null default gen_random_uuid(),
    "order_id" uuid not null,
    "order_item_id" uuid not null,
    "requested_by" uuid not null,
    "status" public.alternative_request_status default 'pending'::public.alternative_request_status,
    "note" text,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."order_alternative_requests" enable row level security;

CREATE UNIQUE INDEX order_alternative_requests_order_item_id_key ON public.order_alternative_requests USING btree (order_item_id);

CREATE UNIQUE INDEX order_alternative_requests_pkey ON public.order_alternative_requests USING btree (id);

alter table "public"."order_alternative_requests" add constraint "order_alternative_requests_pkey" PRIMARY KEY using index "order_alternative_requests_pkey";

alter table "public"."order_alternative_requests" add constraint "order_alternative_requests_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE not valid;

alter table "public"."order_alternative_requests" validate constraint "order_alternative_requests_order_id_fkey";

alter table "public"."order_alternative_requests" add constraint "order_alternative_requests_order_item_id_fkey" FOREIGN KEY (order_item_id) REFERENCES public.order_items(id) ON DELETE CASCADE not valid;

alter table "public"."order_alternative_requests" validate constraint "order_alternative_requests_order_item_id_fkey";

alter table "public"."order_alternative_requests" add constraint "order_alternative_requests_order_item_id_key" UNIQUE using index "order_alternative_requests_order_item_id_key";

alter table "public"."order_alternative_requests" add constraint "order_alternative_requests_requested_by_fkey" FOREIGN KEY (requested_by) REFERENCES public.profiles(id) not valid;

alter table "public"."order_alternative_requests" validate constraint "order_alternative_requests_requested_by_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.add_alternative_product(p_request_id uuid, p_new_product_id uuid, p_quantity integer DEFAULT 1)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_order_id UUID;
BEGIN
  -- Validate request belongs to user and is pending
  SELECT order_id INTO v_order_id
  FROM order_alternative_requests
  WHERE id = p_request_id
    AND status = 'pending'
    AND order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    );

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or unauthorized alternative request';
  END IF;

  -- Add new order item
  INSERT INTO order_items (
    order_id,
    product_id,
    quantity,
    price_at_purchase,
    points_earned_at_purchase
  )
  SELECT
    v_order_id,
    p.id,
    p_quantity,
    p.price,
    p.points_earned
  FROM products p
  WHERE p.id = p_new_product_id;

  -- Mark request resolved
  UPDATE order_alternative_requests
  SET
    status = 'resolved',
    updated_at = now()
  WHERE id = p_request_id;
END;
$function$
;

grant delete on table "public"."order_alternative_requests" to "anon";

grant insert on table "public"."order_alternative_requests" to "anon";

grant references on table "public"."order_alternative_requests" to "anon";

grant select on table "public"."order_alternative_requests" to "anon";

grant trigger on table "public"."order_alternative_requests" to "anon";

grant truncate on table "public"."order_alternative_requests" to "anon";

grant update on table "public"."order_alternative_requests" to "anon";

grant delete on table "public"."order_alternative_requests" to "authenticated";

grant insert on table "public"."order_alternative_requests" to "authenticated";

grant references on table "public"."order_alternative_requests" to "authenticated";

grant select on table "public"."order_alternative_requests" to "authenticated";

grant trigger on table "public"."order_alternative_requests" to "authenticated";

grant truncate on table "public"."order_alternative_requests" to "authenticated";

grant update on table "public"."order_alternative_requests" to "authenticated";

grant delete on table "public"."order_alternative_requests" to "postgres";

grant insert on table "public"."order_alternative_requests" to "postgres";

grant references on table "public"."order_alternative_requests" to "postgres";

grant select on table "public"."order_alternative_requests" to "postgres";

grant trigger on table "public"."order_alternative_requests" to "postgres";

grant truncate on table "public"."order_alternative_requests" to "postgres";

grant update on table "public"."order_alternative_requests" to "postgres";

grant delete on table "public"."order_alternative_requests" to "service_role";

grant insert on table "public"."order_alternative_requests" to "service_role";

grant references on table "public"."order_alternative_requests" to "service_role";

grant select on table "public"."order_alternative_requests" to "service_role";

grant trigger on table "public"."order_alternative_requests" to "service_role";

grant truncate on table "public"."order_alternative_requests" to "service_role";

grant update on table "public"."order_alternative_requests" to "service_role";


  create policy "Agents create alternative requests"
  on "public"."order_alternative_requests"
  as permissive
  for insert
  to public
with check (((requested_by = auth.uid()) AND (EXISTS ( SELECT 1
   FROM (public.orders o
     JOIN public.profiles p ON ((p.id = auth.uid())))
  WHERE ((o.id = order_alternative_requests.order_id) AND (p.role = 'agent'::public.user_role) AND (o.pickup_location_id = p.assigned_location_id))))));



  create policy "Customers view own alternative requests"
  on "public"."order_alternative_requests"
  as permissive
  for select
  to public
using ((order_id IN ( SELECT orders.id
   FROM public.orders
  WHERE (orders.user_id = auth.uid()))));




