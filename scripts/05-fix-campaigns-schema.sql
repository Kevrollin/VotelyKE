-- Fix campaigns table to add missing columns
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS title VARCHAR(255);
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS subtitle VARCHAR(500);
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMP WITH TIME ZONE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS campaign_end_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS registration_link_token VARCHAR(100) UNIQUE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS registration_link_expires_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'draft';

-- Update existing columns if they exist but are different
UPDATE campaigns SET status = 'active' WHERE is_active = true AND status IS NULL;
UPDATE campaigns SET campaign_end_date = end_date WHERE campaign_end_date IS NULL;

-- Add constraints
ALTER TABLE campaigns ADD CONSTRAINT IF NOT EXISTS campaigns_status_check 
  CHECK (status IN ('draft', 'active', 'registration_closed', 'completed', 'cancelled'));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_dates ON campaigns(registration_deadline, campaign_end_date);
CREATE INDEX IF NOT EXISTS idx_artists_campaign ON artists(campaign_id);
CREATE INDEX IF NOT EXISTS idx_votes_campaign ON votes(campaign_id);

-- Function to get current active campaign
CREATE OR REPLACE FUNCTION get_current_campaign()
RETURNS TABLE (
  id UUID,
  title VARCHAR(255),
  subtitle VARCHAR(500),
  description TEXT,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  campaign_end_date TIMESTAMP WITH TIME ZONE,
  registration_link_token VARCHAR(100),
  status VARCHAR(20),
  is_registration_open BOOLEAN,
  is_voting_open BOOLEAN,
  time_until_registration_deadline INTERVAL,
  time_until_campaign_end INTERVAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.title,
    c.subtitle,
    c.description,
    c.registration_deadline,
    c.campaign_end_date,
    c.registration_link_token,
    COALESCE(c.status, CASE WHEN c.is_active THEN 'active' ELSE 'draft' END) as status,
    (NOW() < COALESCE(c.registration_deadline, c.end_date)) as is_registration_open,
    (NOW() >= COALESCE(c.registration_deadline, c.start_date) AND NOW() < COALESCE(c.campaign_end_date, c.end_date)) as is_voting_open,
    (COALESCE(c.registration_deadline, c.end_date) - NOW()) as time_until_registration_deadline,
    (COALESCE(c.campaign_end_date, c.end_date) - NOW()) as time_until_campaign_end
  FROM campaigns c
  WHERE (c.status IN ('active', 'registration_closed') OR c.is_active = true)
    AND NOW() < COALESCE(c.campaign_end_date, c.end_date)
  ORDER BY c.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Function to get campaign by token
CREATE OR REPLACE FUNCTION get_campaign_by_token(token_param VARCHAR(100))
RETURNS TABLE (
  id UUID,
  title VARCHAR(255),
  subtitle VARCHAR(500),
  description TEXT,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  campaign_end_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20),
  is_registration_open BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.title,
    c.subtitle,
    c.description,
    c.registration_deadline,
    c.campaign_end_date,
    COALESCE(c.status, CASE WHEN c.is_active THEN 'active' ELSE 'draft' END) as status,
    (NOW() < COALESCE(c.registration_deadline, c.end_date)) as is_registration_open
  FROM campaigns c
  WHERE c.registration_link_token = token_param
    AND (c.status IN ('active', 'registration_closed') OR c.is_active = true)
    AND NOW() < COALESCE(c.registration_link_expires_at, c.end_date);
END;
$$ LANGUAGE plpgsql;
