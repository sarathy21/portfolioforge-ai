-- Portfolios already public on a template when it became premium keep it for free.
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS free_template TEXT;
UPDATE portfolios
SET free_template = COALESCE(content->'specification'->>'template', template)
WHERE is_published
  AND COALESCE(content->'specification'->>'template', template) IN ('nebula', 'request', 'prestige', 'journey3d');
