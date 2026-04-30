-- ============================================
-- TELEGRAM BOT - SUPABASE DATABASE SCHEMA
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Table: roles (menyimpan Mod yang ditambahkan Owner)
CREATE TABLE IF NOT EXISTS roles (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  username TEXT,
  role TEXT NOT NULL CHECK (role IN ('owner', 'mod', 'og', 'user')),
  added_by BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: about_group (hanya 1 row, hanya Owner bisa edit)
CREATE TABLE IF NOT EXISTS about_group (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL DEFAULT '',
  updated_by BIGINT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default about_group row
INSERT INTO about_group (content) VALUES ('') ON CONFLICT DO NOTHING;

-- Table: creators_info (list campaign creators)
CREATE TABLE IF NOT EXISTS creators_info (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  about TEXT,
  start_date TEXT,
  end_date TEXT,
  content_type TEXT,
  link_info TEXT,
  added_by BIGINT,
  added_by_username TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: partnership (list campaign partnership)
CREATE TABLE IF NOT EXISTS partnership (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  about TEXT,
  start_date TEXT,
  end_date TEXT,
  content_type TEXT,
  link_info TEXT,
  added_by BIGINT,
  added_by_username TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: ambassador_info (list ambassador)
CREATE TABLE IF NOT EXISTS ambassador_info (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  about TEXT,
  start_date TEXT,
  end_date TEXT,
  content_type TEXT,
  link_info TEXT,
  added_by BIGINT,
  added_by_username TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
