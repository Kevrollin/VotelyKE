-- Insert sample campaign
INSERT INTO campaigns (id, name, description, is_active) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'Best Artist 2024',
  'Vote for your favorite artist of 2024! Support emerging talent in the music industry.',
  true
) ON CONFLICT (id) DO NOTHING;

-- Insert sample artists
INSERT INTO artists (name, bio, image_url, campaign_id) VALUES
(
  'Amara Sounds',
  'Rising Afrobeats sensation with a unique blend of traditional and modern sounds. Known for powerful vocals and energetic performances.',
  '/placeholder.svg?height=400&width=400',
  '550e8400-e29b-41d4-a716-446655440000'
),
(
  'DJ Pulse',
  'Electronic music producer and DJ specializing in house and techno. Has performed at major festivals across East Africa.',
  '/placeholder.svg?height=400&width=400',
  '550e8400-e29b-41d4-a716-446655440000'
),
(
  'Melody Grace',
  'Singer-songwriter with a soulful voice and heartfelt lyrics. Combines R&B with contemporary pop influences.',
  '/placeholder.svg?height=400&width=400',
  '550e8400-e29b-41d4-a716-446655440000'
),
(
  'Urban Poets',
  'Hip-hop duo known for socially conscious lyrics and innovative beats. Champions of youth empowerment through music.',
  '/placeholder.svg?height=400&width=400',
  '550e8400-e29b-41d4-a716-446655440000'
)
ON CONFLICT DO NOTHING;
