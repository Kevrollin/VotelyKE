-- Create campaigns table for managing voting campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(500),
  description TEXT,
  registration_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  campaign_end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  registration_link_token VARCHAR(100) UNIQUE NOT NULL,
  registration_link_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'registration_closed', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add campaign_id to artists table
ALTER TABLE artists ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id);

-- Add campaign_id to votes table  
ALTER TABLE votes ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_dates ON campaigns(registration_deadline, campaign_end_date);
CREATE INDEX IF NOT EXISTS idx_artists_campaign ON artists(campaign_id);
CREATE INDEX IF NOT EXISTS idx_votes_campaign ON votes(campaign_id);

-- Function to automatically update campaign status based on dates
CREATE OR REPLACE FUNCTION update_campaign_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Update status based on current time and dates
  UPDATE campaigns 
  SET status = CASE 
    WHEN NOW() < registration_deadline THEN 'active'
    WHEN NOW() >= registration_deadline AND NOW() < campaign_end_date THEN 'registration_closed'
    WHEN NOW() >= campaign_end_date THEN 'completed'
    ELSE status
  END,
  updated_at = NOW()
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update campaign status on insert/update
DROP TRIGGER IF EXISTS trigger_update_campaign_status ON campaigns;
CREATE TRIGGER trigger_update_campaign_status
  AFTER INSERT OR UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION update_campaign_status();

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
    c.status,
    (NOW() < c.registration_deadline) as is_registration_open,
    (NOW() >= c.registration_deadline AND NOW() < c.campaign_end_date) as is_voting_open,
    (c.registration_deadline - NOW()) as time_until_registration_deadline,
    (c.campaign_end_date - NOW()) as time_until_campaign_end
  FROM campaigns c
  WHERE c.status IN ('active', 'registration_closed')
    AND NOW() < c.campaign_end_date
  ORDER BY c.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;
