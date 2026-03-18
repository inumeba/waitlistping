-- WaitlistPing Database Schema
-- Run this in your Supabase SQL Editor

-- Waitlists table
CREATE TABLE waitlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  creator_email TEXT NOT NULL,
  launched BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscribers table
CREATE TABLE subscribers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  waitlist_id UUID REFERENCES waitlists(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(waitlist_id, email)
);

-- Index for fast lookups
CREATE INDEX idx_waitlists_slug ON waitlists(slug);
CREATE INDEX idx_subscribers_waitlist_id ON subscribers(waitlist_id);

-- Custom branding columns
ALTER TABLE waitlists ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '#7c3aed';
ALTER TABLE waitlists ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE waitlists ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'free';

-- Referral system columns
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS referred_by TEXT;
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS referral_count INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_subscribers_referral_code ON subscribers(referral_code);

-- RPC function to increment referral count atomically
CREATE OR REPLACE FUNCTION increment_referral_count(ref_code TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE subscribers
  SET referral_count = referral_count + 1
  WHERE referral_code = ref_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Row Level Security
ALTER TABLE waitlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

-- Policies: allow all via service role (API routes use service role key)
CREATE POLICY "Allow all for service role" ON waitlists FOR ALL USING (true);
CREATE POLICY "Allow all for service role" ON subscribers FOR ALL USING (true);
