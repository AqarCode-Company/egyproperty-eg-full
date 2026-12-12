-- Users (admin / advisor / editor)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  role VARCHAR(32) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Default admin (password: ChangeMe123! ) — change immediately in production
-- Hash generated with BCrypt work factor 11
INSERT INTO users (id, email, password_hash, full_name, role, is_active)
VALUES (
  'a0000000-0000-4000-8000-000000000001',
  'admin@egyproperty.eg',
  '$2b$11$yN5aju1bvmvANAvv7O8g..GVgog.llMoJXHsUbfRCiWBOJDlteKai',
  'Platform Admin',
  'admin',
  TRUE
) ON CONFLICT (email) DO NOTHING;

-- Media assets metadata
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY,
  file_name VARCHAR(512) NOT NULL,
  content_type VARCHAR(128) NOT NULL,
  size_bytes BIGINT NOT NULL,
  storage_path TEXT NOT NULL,
  public_url VARCHAR(1024) NOT NULL,
  uploaded_by_user_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_created_at ON media_assets (created_at DESC);
