-- Campaigns table: bank/card promotions linked to products

CREATE TABLE public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  campaign_title TEXT NOT NULL,
  reward_amount NUMERIC NOT NULL CHECK (reward_amount >= 0),
  reward_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT campaigns_end_after_start CHECK (end_date >= start_date)
);

CREATE INDEX campaigns_product_id_idx ON public.campaigns (product_id);
CREATE INDEX campaigns_end_date_idx ON public.campaigns (end_date);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read campaigns" ON public.campaigns;
CREATE POLICY "Public read campaigns"
ON public.campaigns
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.campaigns (
  product_id,
  bank_name,
  campaign_title,
  reward_amount,
  reward_type,
  start_date,
  end_date
)
SELECT
  p.id,
  v.bank_name,
  v.campaign_title,
  v.reward_amount,
  v.reward_type,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '30 days'
FROM public.products p
CROSS JOIN (
  VALUES
    ('Worldcard', '1500 TL Worldpuan', 1500, 'Worldpuan'),
    ('Axess', '750 TL Chip Para', 750, 'Chip Para'),
    ('Bonus', '500 TL Bonus', 500, 'Bonus')
) AS v(bank_name, campaign_title, reward_amount, reward_type)
WHERE p.slug = 'dyson-v15';
