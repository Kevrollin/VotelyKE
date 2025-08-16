-- Complete schema fix for Votely campaign system
-- This script adds missing columns, relationships, and functions

-- Add missing columns to campaigns table
ALTER TABLE campaigns 
ADD COLUMN IF NOT EXISTS registration_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS registration_token text UNIQUE,
ADD COLUMN IF NOT EXISTS subtitle text,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'draft';

-- Add campaign_id to votes table if it doesn't exist
ALTER TABLE votes 
ADD COLUMN IF NOT EXISTS campaign_id uuid REFERENCES campaigns(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_dates ON campaigns(start_date, end_date, registration_deadline);
CREATE INDEX IF NOT EXISTS idx_votes_campaign ON votes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_artists_campaign ON artists(campaign_id);

-- Create function to get current campaign
CREATE OR REPLACE FUNCTION get_current_campaign()
RETURNS TABLE (
    id uuid,
    name varchar,
    subtitle text,
    description text,
    start_date timestamptz,
    end_date timestamptz,
    registration_deadline timestamptz,
    registration_token text,
    status text,
    is_active boolean,
    created_at timestamptz,
    updated_at timestamptz
) 
LANGUAGE sql
AS $$
    SELECT 
        c.id,
        c.name,
        c.subtitle,
        c.description,
        c.start_date,
        c.end_date,
        c.registration_deadline,
        c.registration_token,
        c.status,
        c.is_active,
        c.created_at,
        c.updated_at
    FROM campaigns c
    WHERE c.is_active = true 
    AND c.status IN ('registration_open', 'voting_open')
    ORDER BY c.created_at DESC
    LIMIT 1;
$$;

-- Create function to get campaign status
CREATE OR REPLACE FUNCTION get_campaign_status(campaign_id uuid)
RETURNS text
LANGUAGE sql
AS $$
    SELECT 
        CASE 
            WHEN c.registration_deadline > NOW() THEN 'registration_open'
            WHEN c.end_date > NOW() THEN 'voting_open'
            ELSE 'ended'
        END
    FROM campaigns c
    WHERE c.id = campaign_id;
$$;

-- Create function to update campaign status automatically
CREATE OR REPLACE FUNCTION update_campaign_status()
RETURNS void
LANGUAGE sql
AS $$
    UPDATE campaigns 
    SET status = CASE 
        WHEN registration_deadline > NOW() THEN 'registration_open'
        WHEN end_date > NOW() THEN 'voting_open'
        ELSE 'ended'
    END
    WHERE is_active = true;
$$;

-- Create trigger to update campaign status
CREATE OR REPLACE FUNCTION trigger_update_campaign_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.status = CASE 
        WHEN NEW.registration_deadline > NOW() THEN 'registration_open'
        WHEN NEW.end_date > NOW() THEN 'voting_open'
        ELSE 'ended'
    END;
    RETURN NEW;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS update_campaign_status_trigger ON campaigns;
CREATE TRIGGER update_campaign_status_trigger
    BEFORE INSERT OR UPDATE ON campaigns
    FOR EACH ROW
    EXECUTE FUNCTION trigger_update_campaign_status();

-- Update existing campaigns to have proper status
UPDATE campaigns 
SET status = CASE 
    WHEN registration_deadline IS NULL OR registration_deadline > NOW() THEN 'registration_open'
    WHEN end_date > NOW() THEN 'voting_open'
    ELSE 'ended'
END;

-- Create function to get campaign with vote counts
CREATE OR REPLACE FUNCTION get_campaign_with_stats(campaign_id uuid)
RETURNS TABLE (
    id uuid,
    name varchar,
    subtitle text,
    description text,
    start_date timestamptz,
    end_date timestamptz,
    registration_deadline timestamptz,
    registration_token text,
    status text,
    is_active boolean,
    total_votes bigint,
    total_artists bigint,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE sql
AS $$
    SELECT 
        c.id,
        c.name,
        c.subtitle,
        c.description,
        c.start_date,
        c.end_date,
        c.registration_deadline,
        c.registration_token,
        c.status,
        c.is_active,
        COALESCE(SUM(v.vote_count), 0) as total_votes,
        COUNT(DISTINCT a.id) as total_artists,
        c.created_at,
        c.updated_at
    FROM campaigns c
    LEFT JOIN artists a ON a.campaign_id = c.id
    LEFT JOIN votes v ON v.campaign_id = c.id
    WHERE c.id = campaign_id
    GROUP BY c.id, c.name, c.subtitle, c.description, c.start_date, c.end_date, 
             c.registration_deadline, c.registration_token, c.status, c.is_active, 
             c.created_at, c.updated_at;
$$;
