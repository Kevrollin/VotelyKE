-- Insert a sample campaign for testing
INSERT INTO campaigns (
  title,
  subtitle, 
  description,
  registration_deadline,
  campaign_end_date,
  registration_link_token,
  registration_link_expires_at,
  status
) VALUES (
  'Votely Music Awards 2025',
  'Vote for your favorite emerging artists',
  'Join us in celebrating the best emerging musical talent of 2025. Artists can register until the deadline, then voting opens to the public.',
  NOW() + INTERVAL '7 days',
  NOW() + INTERVAL '14 days', 
  'vma2025-' || substr(md5(random()::text), 1, 8),
  NOW() + INTERVAL '7 days',
  'active'
);

-- Update existing artists to be part of the sample campaign
UPDATE artists 
SET campaign_id = (SELECT id FROM campaigns WHERE title = 'Votely Music Awards 2025' LIMIT 1)
WHERE campaign_id IS NULL;

-- Update existing votes to be part of the sample campaign  
UPDATE votes
SET campaign_id = (SELECT id FROM campaigns WHERE title = 'Votely Music Awards 2025' LIMIT 1)
WHERE campaign_id IS NULL;
