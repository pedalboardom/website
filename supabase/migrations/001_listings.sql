CREATE TABLE listings (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reverb_id           text UNIQUE,
  title               text NOT NULL,
  make                text,
  model               text,
  year                text,
  finish              text,
  condition           text,
  description         text,
  price_cents         integer NOT NULL,
  reverb_price_cents  integer,
  currency            text DEFAULT 'USD',
  photos              jsonb DEFAULT '[]',
  reverb_url          text,
  status              text DEFAULT 'active',
  local_only          boolean DEFAULT true,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read" ON listings
  FOR SELECT USING (status = 'active');

CREATE POLICY "auth_all" ON listings
  USING (auth.role() = 'authenticated');

CREATE INDEX listings_status_idx ON listings (status);
CREATE INDEX listings_reverb_id_idx ON listings (reverb_id) WHERE reverb_id IS NOT NULL;

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
