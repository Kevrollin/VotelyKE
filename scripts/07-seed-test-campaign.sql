-- Create a test campaign for immediate testing
INSERT INTO campaigns (
    id,
    name,
    subtitle,
    description,
    start_date,
    end_date,
    registration_deadline,
    registration_token,
    status,
    is_active,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'Votely Launch Campaign',
    'Vote for your favorite emerging artist',
    'Join our inaugural campaign to discover and support the next generation of musical talent. Artists compete for recognition and prizes.',
    NOW(),
    NOW() + INTERVAL '7 days',
    NOW() + INTERVAL '3 days',
    'launch-2024-' || substr(gen_random_uuid()::text, 1, 8),
    'registration_open',
    true,
    NOW(),
    NOW()
) ON CONFLICT DO NOTHING;
