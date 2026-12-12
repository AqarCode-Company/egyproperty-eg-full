CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS developers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(120) NOT NULL UNIQUE,
  name_en VARCHAR(180) NOT NULL,
  name_ar VARCHAR(180) NOT NULL,
  founded_year INT NOT NULL,
  headquarters_en VARCHAR(180) NOT NULL,
  headquarters_ar VARCHAR(180) NOT NULL,
  summary_en TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  delivered_units INT NOT NULL DEFAULT 0,
  active_projects_count INT NOT NULL DEFAULT 0,
  land_bank_million_sqm NUMERIC(8,2) NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(140) NOT NULL UNIQUE,
  name_en VARCHAR(200) NOT NULL,
  name_ar VARCHAR(200) NOT NULL,
  tagline_en TEXT NOT NULL,
  tagline_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  district VARCHAR(60) NOT NULL,
  developer_id UUID NOT NULL REFERENCES developers(id) ON DELETE RESTRICT,
  starting_price_egp NUMERIC(14,2) NOT NULL,
  min_area_sqm INT NOT NULL,
  max_area_sqm INT NOT NULL,
  delivery_year INT NOT NULL,
  down_payment_percent INT NOT NULL,
  installment_years INT NOT NULL,
  construction_progress INT NOT NULL DEFAULT 0,
  hero_image TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(160) NOT NULL UNIQUE,
  reference_code VARCHAR(40) NOT NULL UNIQUE,
  title_en VARCHAR(220) NOT NULL,
  title_ar VARCHAR(220) NOT NULL,
  summary_en TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  district VARCHAR(60) NOT NULL,
  type VARCHAR(40) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'available',
  purpose VARCHAR(20) NOT NULL DEFAULT 'sale',
  price_egp NUMERIC(14,2) NOT NULL,
  area_sqm INT NOT NULL,
  bedrooms INT NOT NULL,
  bathrooms INT NOT NULL,
  down_payment_percent INT NOT NULL,
  installment_years INT NOT NULL,
  delivery_year INT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  hero_image TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_filter ON properties(district, status, type);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price_egp);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(180) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  preferred_locale VARCHAR(5) NOT NULL DEFAULT 'en',
  property_id UUID NULL REFERENCES properties(id) ON DELETE SET NULL,
  project_id UUID NULL REFERENCES projects(id) ON DELETE SET NULL,
  budget_egp NUMERIC(14,2) NULL,
  message TEXT NOT NULL,
  source VARCHAR(40) NOT NULL DEFAULT 'property_detail',
  status VARCHAR(40) NOT NULL DEFAULT 'new',
  assigned_advisor VARCHAR(120) NOT NULL DEFAULT 'Nourhan Tarek',
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads(status, created_at DESC);
