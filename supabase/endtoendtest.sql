-- user login
-- enters referal code if available (verify it)
-- make payment of regular membership (50$)
-- activate regular memeber ship on the payment success
select activate_regular_membership('ffe41a87-ed53-4524-bfc1-aa4d3b3408cb');
-- can change this function to call after the payment is success
-- then user add products to cart 
-- place that order
select set_config('request.jwt.claim.sub', 'ffe41a87-ed53-4524-bfc1-aa4d3b3408cb', true); --user login

select place_order(
  '5c6d780b-150b-4f5b-b2d7-0871dd086ffa'::uuid,
  'cash_at_pickup',
  '[
    {
      "product_id": "38fad0cc-ac35-4f32-aceb-7c2f26340f43",
      "quantity": 2
    },
    {
      "product_id": "6b9704b5-116c-4178-bf0a-2a7a2a441798",
      "quantity": 1
    }
  ]'::jsonb
);




