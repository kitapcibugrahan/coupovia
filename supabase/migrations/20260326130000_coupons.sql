-- Coupovia: coupons table, indexes, RLS, and seed data

CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  code TEXT,
  discount TEXT,
  affiliate_url TEXT,
  expires_at TIMESTAMPTZ,
  verified BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  clicks INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT coupons_clicks_non_negative CHECK (clicks >= 0),
  CONSTRAINT coupons_store_code_unique UNIQUE (store_id, code)
);

CREATE INDEX coupons_store_id_idx ON public.coupons (store_id);
CREATE INDEX coupons_featured_idx ON public.coupons (featured) WHERE featured = true;
CREATE INDEX coupons_verified_idx ON public.coupons (verified) WHERE verified = true;
CREATE INDEX coupons_expires_at_idx ON public.coupons (expires_at);

CREATE OR REPLACE FUNCTION public.set_coupons_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER coupons_set_updated_at
BEFORE UPDATE ON public.coupons
FOR EACH ROW
EXECUTE FUNCTION public.set_coupons_updated_at();

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active verified coupons"
ON public.coupons
FOR SELECT
TO anon, authenticated
USING (
  verified = true
  AND (expires_at IS NULL OR expires_at > now())
);

WITH numbered_stores AS (
  SELECT
    id,
    name,
    slug,
    website,
    row_number() OVER (ORDER BY featured DESC, coupon_count DESC NULLS LAST, name) - 1 AS store_idx,
    COUNT(*) OVER () AS store_count
  FROM public.stores
),
coupon_templates AS (
  SELECT *
  FROM (
    VALUES
      (1, '20% off fashion & home', 'Save on seasonal collections, shoes, and home essentials.', 'MODA20', '20% OFF', 3, false, 42),
      (2, '₺150 off orders over ₺750', 'Minimum spend applies. Valid on marketplace bestsellers.', 'SAVE150', '₺150 OFF', 5, false, 88),
      (3, 'Free shipping on electronics', 'No minimum order on phones, tablets, and accessories.', 'SHIPFREE', 'FREE SHIP', 7, false, 31),
      (4, '15% off selected categories', 'Applies to participating brands at checkout.', 'DEAL15', '15% OFF', 2, false, 67),
      (5, '10% off TVs & audio', 'Valid on soundbars, headphones, and select TV models.', 'TV10', '10% OFF', 4, false, 19),
      (6, '₺200 off laptops', 'Minimum laptop price ₺8,999. While stocks last.', 'LAP200', '₺200 OFF', 6, false, 54),
      (7, '22% off new season', 'Fresh arrivals only. Cannot combine with other offers.', 'NEW22', '22% OFF', 7, false, 73),
      (8, 'Buy 2 get 1 free on basics', 'Cheapest item free. Selected cotton tees and socks.', 'B2G1', 'B2G1 FREE', 9, false, 26),
      (9, '₺75 off first app order', 'New customers only via mobile app checkout.', 'APP75', '₺75 OFF', 10, false, 112),
      (10, '12% off sports & outdoor', 'Running shoes, fitness gear, and camping essentials.', 'SPORT12', '12% OFF', 8, false, 45),
      (11, 'Extra 25% off select brands — today only', 'Exclusive daily deal on fashion and accessories.', 'GUNUN25', '25% OFF', 1, true, 201),
      (12, '₺300 off orders over ₺2,000', 'Large basket discount for premium electronics.', 'BIG300', '₺300 OFF', 11, false, 38),
      (13, '18% off beauty & skincare', 'Top brands in makeup, serums, and hair care.', 'GLOW18', '18% OFF', 5, false, 59),
      (14, 'Free delivery on groceries', 'Same-day delivery slots in eligible cities.', 'GROCERY', 'FREE DELIVERY', 4, false, 97),
      (15, '₺50 off books & stationery', 'Applies to orders over ₺250 in media categories.', 'READ50', '₺50 OFF', 14, false, 14),
      (16, '30% off outlet styles', 'Last season colors and sizes. Final sale items.', 'OUT30', '30% OFF', 6, false, 83),
      (17, '₺120 off home appliances', 'Vacuum cleaners, air fryers, and small kitchen gear.', 'HOME120', '₺120 OFF', 8, false, 47),
      (18, '14% off baby & kids', 'Diapers, strollers, and school essentials.', 'BABY14', '14% OFF', 12, false, 36),
      (19, '8% off gaming accessories', 'Controllers, headsets, and gaming chairs.', 'GAME8', '8% OFF', 9, false, 22),
      (20, '₺90 off pet supplies', 'Food, litter, and grooming products over ₺400.', 'PET90', '₺90 OFF', 13, false, 29),
      (21, '17% off kitchen & dining', 'Pots, pans, and tableware collections.', 'CHEF17', '17% OFF', 7, false, 41),
      (22, '₺250 off smartphones', 'Selected models from major brands only.', 'PHONE250', '₺250 OFF', 5, false, 65),
      (23, '11% off furniture', 'Sofas, desks, and storage solutions online.', 'ROOM11', '11% OFF', 15, false, 18),
      (24, 'Free gift with perfume purchase', 'Complimentary mini fragrance on orders over ₺600.', 'SCENTGIFT', 'FREE GIFT', 6, false, 52),
      (25, '₺180 off white goods', 'Refrigerators and washing machines over ₺12,000.', 'WHITE180', '₺180 OFF', 10, false, 33),
      (26, '16% off sunglasses & eyewear', 'Polarized lenses and designer frames.', 'SUN16', '16% OFF', 4, false, 27),
      (27, '₺60 off supplements', 'Vitamins and protein products over ₺350.', 'FIT60', '₺60 OFF', 11, false, 44),
      (28, '13% off watches & jewelry', 'Men''s and women''s collections while stocks last.', 'TIME13', '13% OFF', 9, false, 21),
      (29, '₺140 off tablets', 'Minimum tablet price ₺5,499 at checkout.', 'TAB140', '₺140 OFF', 7, false, 58),
      (30, '19% off winter outerwear', 'Coats, puffers, and thermal layers.', 'WARM19', '19% OFF', 12, false, 76),
      (31, '₺110 off sneakers', 'Applies to selected athletic and lifestyle shoes.', 'KICK110', '₺110 OFF', 3, false, 91),
      (32, '9% off smart home devices', 'Cameras, sensors, and voice assistants.', 'SMART9', '9% OFF', 8, false, 37),
      (33, '₺95 off office chairs', 'Ergonomic models over ₺1,499 online only.', 'DESK95', '₺95 OFF', 14, false, 16),
      (34, '21% off lingerie & sleepwear', 'Seasonal sleep sets and lounge collections.', 'REST21', '21% OFF', 5, false, 48),
      (35, '₺170 off monitors', '24" and 27" displays for work and gaming.', 'MON170', '₺170 OFF', 6, false, 39),
      (36, '10% off organic food', 'Pantry staples and cold-pressed oils.', 'ORG10', '10% OFF', 10, false, 55),
      (37, '₺80 off luggage & travel', 'Suitcases and carry-ons over ₺900.', 'TRIP80', '₺80 OFF', 13, false, 24),
      (38, '15% off power tools', 'Drills, saws, and workshop accessories.', 'TOOL15', '15% OFF', 11, false, 32),
      (39, '₺130 off air purifiers', 'HEPA models from participating brands.', 'AIR130', '₺130 OFF', 9, false, 28),
      (40, '23% off denim collection', 'Jeans, jackets, and skirts in selected fits.', 'DENIM23', '23% OFF', 4, false, 69),
      (41, '₺65 off coffee machines', 'Capsule and espresso machines over ₺2,200.', 'BREW65', '₺65 OFF', 8, false, 43),
      (42, '12% off board games & toys', 'Family games and educational toys.', 'PLAY12', '12% OFF', 15, false, 17),
      (43, '₺220 off robot vacuums', 'Selected autonomous models this week only.', 'ROBO220', '₺220 OFF', 7, false, 61),
      (44, '18% off maternity wear', 'Comfort fits and nursing-friendly styles.', 'MOM18', '18% OFF', 12, false, 35),
      (45, '₺55 off car accessories', 'Phone mounts, chargers, and organizers.', 'AUTO55', '₺55 OFF', 10, false, 23),
      (46, '14% off bedding sets', 'Duvet covers, sheets, and pillow bundles.', 'SLEEP14', '14% OFF', 6, false, 46),
      (47, '₺160 off cameras', 'Mirrorless kits and compact travel cameras.', 'PHOTO160', '₺160 OFF', 11, false, 57),
      (48, '20% off plus-size fashion', 'Extended sizes across tops, pants, and dresses.', 'PLUS20', '20% OFF', 5, false, 74),
      (49, '₺85 off printers & ink', 'Home office bundles over ₺1,200.', 'PRINT85', '₺85 OFF', 13, false, 20),
      (50, '11% off hiking gear', 'Backpacks, boots, and trekking poles.', 'HIKE11', '11% OFF', 9, false, 30),
      (51, '₺190 off gaming laptops', 'RTX-equipped models over ₺24,999.', 'GAME190', '₺190 OFF', 4, false, 66),
      (52, '17% off swimwear', 'Bikinis, trunks, and cover-ups for the season.', 'SWIM17', '17% OFF', 8, false, 51),
      (53, '₺70 off vitamins bundle', 'Multivitamin packs over ₺280.', 'VITA70', '₺70 OFF', 14, false, 25),
      (54, '13% off curtains & blinds', 'Custom-cut window treatments online.', 'WINDOW13', '13% OFF', 12, false, 19),
      (55, '₺240 off e-bikes', 'Urban commuter models over ₺18,500.', 'EBIKE240', '₺240 OFF', 6, false, 62),
      (56, '16% off formal wear', 'Suits, shirts, and occasion dresses.', 'FORM16', '16% OFF', 7, false, 53),
      (57, '₺100 off smartwatches', 'Fitness trackers and hybrid watches.', 'WATCH100', '₺100 OFF', 5, false, 78),
      (58, '10% off craft & hobby', 'Yarn, paint sets, and DIY kits.', 'CRAFT10', '10% OFF', 15, false, 15),
      (59, '₺135 off microwaves', 'Built-in and countertop models over ₺3,400.', 'MICRO135', '₺135 OFF', 10, false, 34),
      (60, '24% off sandals & slides', 'Summer footwear for men and women.', 'SAND24', '24% OFF', 3, false, 82),
      (61, '₺115 off skincare sets', 'Cleanser + moisturizer bundles over ₺550.', 'SKIN115', '₺115 OFF', 9, false, 49),
      (62, '12% off musical instruments', 'Guitars, keyboards, and studio gear.', 'MUSIC12', '12% OFF', 11, false, 26),
      (63, '₺205 off projectors', 'Home cinema models over ₺9,800.', 'PROJ205', '₺205 OFF', 8, false, 40),
      (64, '19% off workwear', 'Office-ready blazers, trousers, and shirts.', 'WORK19', '19% OFF', 6, false, 71),
      (65, '₺125 off blenders & mixers', 'Kitchen appliances over ₺1,850.', 'MIX125', '₺125 OFF', 13, false, 38),
      (66, '15% off camping furniture', 'Chairs, tables, and portable kitchens.', 'CAMP15', '15% OFF', 12, false, 31),
      (67, '₺155 off cordless vacuums', 'Stick vacuums over ₺4,200 online only.', 'CORD155', '₺155 OFF', 7, false, 56),
      (68, '21% off athleisure', 'Leggings, hoodies, and training tops.', 'ACTIVE21', '21% OFF', 4, false, 87),
      (69, '₺88 off contact lenses', 'Daily and monthly packs over ₺420.', 'LENS88', '₺88 OFF', 14, false, 22),
      (70, '11% off garden tools', 'Pruners, hoses, and planters.', 'GARDEN11', '11% OFF', 10, false, 18),
      (71, '₺175 off sound systems', 'Bluetooth speakers and home audio sets.', 'SOUND175', '₺175 OFF', 5, false, 64),
      (72, '18% off leather goods', 'Bags, belts, and wallets in selected lines.', 'LEATHER18', '18% OFF', 9, false, 50),
      (73, '₺145 off dishwashers', 'Energy-efficient models over ₺11,500.', 'DISH145', '₺145 OFF', 11, false, 37),
      (74, '14% off rain jackets', 'Waterproof shells for commute and travel.', 'RAIN14', '14% OFF', 8, false, 45),
      (75, '₺98 off fitness trackers', 'Bands and watches over ₺890.', 'FIT98', '₺98 OFF', 6, false, 60),
      (76, '20% off home fragrance', 'Candles, diffusers, and room sprays.', 'AROMA20', '20% OFF', 12, false, 42),
      (77, '₺210 off OLED TVs', '55" and 65" panels over ₺29,999.', 'OLED210', '₺210 OFF', 4, false, 79),
      (78, '16% off school uniforms', 'Sets for primary and secondary students.', 'SCHOOL16', '16% OFF', 15, false, 33),
      (79, '₺105 off espresso pods', 'Compatible capsules over ₺450.', 'POD105', '₺105 OFF', 10, false, 27),
      (80, '13% off photo printers', 'Instant and portable printers online.', 'INST13', '13% OFF', 7, false, 36)
  ) AS templates(
    template_id,
    title,
    description,
    code,
    discount,
    days_until_expiry,
    featured,
    clicks
  )
),
seed_rows AS (
  SELECT
    ns.id AS store_id,
    ct.title,
    ct.description,
    ct.code,
    ct.discount,
    CASE
      WHEN ns.website IS NULL OR btrim(ns.website) = '' THEN NULL
      ELSE ns.website || CASE WHEN ns.website LIKE '%?%' THEN '&' ELSE '?' END || 'utm_source=coupovia&utm_medium=coupon&utm_campaign=' || lower(ct.code)
    END AS affiliate_url,
    now() + (ct.days_until_expiry || ' days')::interval AS expires_at,
    true AS verified,
    ct.featured,
    ct.clicks
  FROM coupon_templates ct
  JOIN numbered_stores ns
    ON ns.store_count > 0
   AND ns.store_idx = (ct.template_id - 1) % ns.store_count
)
INSERT INTO public.coupons (
  store_id,
  title,
  description,
  code,
  discount,
  affiliate_url,
  expires_at,
  verified,
  featured,
  clicks
)
SELECT
  store_id,
  title,
  description,
  code,
  discount,
  affiliate_url,
  expires_at,
  verified,
  featured,
  clicks
FROM seed_rows;
