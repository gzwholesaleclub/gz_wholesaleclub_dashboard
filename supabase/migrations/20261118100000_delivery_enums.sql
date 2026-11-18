-- Delivery support, part 1: enum values (must be committed before use in part 2)
ALTER TYPE "public"."order_status" ADD VALUE IF NOT EXISTS 'out_for_delivery';
ALTER TYPE "public"."notification_event" ADD VALUE IF NOT EXISTS 'order_out_for_delivery';
