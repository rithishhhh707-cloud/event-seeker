-- Pulse College Event Registration Platform
-- Sample Seed Data (5 events, future dates relative to today, image_url null)

INSERT INTO public.events (title, description, category, event_date, start_time, venue, total_seats, available_seats, image_url)
VALUES
  (
    'WindowCode',
    'Campus programming sprint and software building challenge for developers.',
    'Hackathon',
    '2026-12-28',
    '10:00 AM EST',
    'Main Hall',
    50,
    50,
    NULL
  ),
  (
    'DevSprint 2026',
    'The flagship 24-hour campus hackathon for builders, designers, and innovators across disciplines.',
    'Hackathon',
    '2026-12-15',
    '09:00 AM EST',
    'Turing Hall & Innovation Lab',
    50,
    50,
    NULL
  ),
  (
    'AI Prompt & Agent Engineering',
    'Hands-on intensive workshop exploring LLM agent architectures, tool execution, and multi-agent workflows.',
    'Workshop',
    '2026-12-18',
    '02:00 PM EST',
    'Gates Building Room 104',
    25,
    25,
    NULL
  ),
  (
    'Frontiers in Quantum Computing',
    'Annual academic symposium hosting quantum mechanics researchers, faculty, and industry pioneers.',
    'Symposium',
    '2026-12-20',
    '10:30 AM EST',
    'Stata Center Auditorium',
    40,
    40,
    NULL
  ),
  (
    'Campus Winter Fest & Acoustic Night',
    'Live acoustic musical sets, campus food trucks, and end-of-quarter celebration for all students and faculty.',
    'Cultural',
    '2026-12-24',
    '06:00 PM EST',
    'Student Quadrangle Amphitheater',
    100,
    100,
    NULL
  ),
  (
    'Exclusive Masters Masterclass',
    'Intimate VIP mentorship session with distinguished visiting fellow and industry executives.',
    'Workshop',
    '2026-12-30',
    '04:00 PM EST',
    'Executive Boardroom 101',
    1,
    1,
    NULL
  )
ON CONFLICT DO NOTHING;
