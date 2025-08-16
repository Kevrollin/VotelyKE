-- Add comprehensive timeline fields to campaigns table
ALTER TABLE campaigns 
ADD COLUMN IF NOT EXISTS subtitle text,
ADD COLUMN IF NOT EXISTS registration_start_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS registration_end_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS voting_start_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS voting_end_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS winner_id uuid REFERENCES artists(id),
ADD COLUMN IF NOT EXISTS status text DEFAULT 'upcoming';

-- Add campaign_id to votes table if not exists
ALTER TABLE votes 
ADD COLUMN IF NOT EXISTS campaign_id uuid REFERENCES campaigns(id);

-- Create enum-like constraint for campaign status
ALTER TABLE campaigns 
DROP CONSTRAINT IF EXISTS campaigns_status_check;

ALTER TABLE campaigns 
ADD CONSTRAINT campaigns_status_check 
CHECK (status IN ('upcoming', 'registration_open', 'voting_open', 'ended'));

-- Create function to automatically update campaign status based on dates
CREATE OR REPLACE FUNCTION update_campaign_status()
RETURNS void AS $$
BEGIN
  UPDATE campaigns 
  SET status = CASE 
    WHEN NOW() < registration_start_date THEN 'upcoming'
    WHEN NOW() >= registration_start_date AND NOW() < registration_end_date THEN 'registration_open'
    WHEN NOW() >= voting_start_date AND NOW() < voting_end_date THEN 'voting_open'
    WHEN NOW() >= end_date THEN 'ended'
    ELSE status
  END
  WHERE status != 'ended';
END;
$$ LANGUAGE plpgsql;

-- Create function to get current active campaign with proper status
CREATE OR REPLACE FUNCTION get_current_campaign()
RETURNS TABLE (
  id uuid,
  name varchar,
  subtitle text,
  description text,
  start_date timestamptz,
  end_date timestamptz,
  registration_start_date timestamptz,
  registration_end_date timestamptz,
  voting_start_date timestamptz,
  voting_end_date timestamptz,
  status text,
  winner_id uuid,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
) AS $$
BEGIN
  -- Update statuses first
  PERFORM update_campaign_status();
  
  -- Return current active campaign
  RETURN QUERY
  SELECT c.id, c.name, c.subtitle, c.description, c.start_date, c.end_date,
         c.registration_start_date, c.registration_end_date,
         c.voting_start_date, c.voting_end_date, c.status, c.winner_id,
         c.is_active, c.created_at, c.updated_at
  FROM campaigns c
  WHERE c.is_active = true 
    AND NOW() >= c.start_date 
    AND NOW() <= c.end_date
  ORDER BY c.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Create function to cleanup ended campaigns (delete artist data but keep campaign info)
CREATE OR REPLACE FUNCTION cleanup_ended_campaigns()
RETURNS void AS $$
BEGIN
  -- Update campaign statuses first
  PERFORM update_campaign_status();
  
  -- Delete votes for ended campaigns
  DELETE FROM votes 
  WHERE campaign_id IN (
    SELECT id FROM campaigns WHERE status = 'ended'
  );
  
  -- Delete artists for ended campaigns
  DELETE FROM artists 
  WHERE campaign_id IN (
    SELECT id FROM campaigns WHERE status = 'ended'
  );
  
  -- Keep campaign info but ensure it's marked as ended
  UPDATE campaigns 
  SET is_active = false 
  WHERE status = 'ended';
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_timeline ON campaigns(registration_start_date, registration_end_date, voting_start_date, voting_end_date);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_votes_campaign_id ON votes(campaign_id);
