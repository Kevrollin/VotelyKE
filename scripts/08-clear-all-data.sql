-- Clear all existing data from the database
-- This script will delete all campaigns, artists, and votes

-- Delete all votes first (due to foreign key constraints)
DELETE FROM votes;

-- Delete all artists
DELETE FROM artists;

-- Delete all campaigns
DELETE FROM campaigns;

-- Reset auto-increment sequences (if using PostgreSQL)
ALTER SEQUENCE IF EXISTS campaigns_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS artists_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS votes_id_seq RESTART WITH 1;

-- Confirm deletion
SELECT 
  (SELECT COUNT(*) FROM campaigns) as campaigns_count,
  (SELECT COUNT(*) FROM artists) as artists_count,
  (SELECT COUNT(*) FROM votes) as votes_count;
