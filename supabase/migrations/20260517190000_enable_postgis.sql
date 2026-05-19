-- Enable PostGIS extension for geolocation queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add geography column for location-based search
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS location geography(POINT, 4326);

-- Populate location column from latitude/longitude
UPDATE tenants 
SET location = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND location IS NULL;

-- Add spatial index on location column
CREATE INDEX IF NOT EXISTS idx_tenants_location_gist ON tenants USING gist (location)
WHERE location IS NOT NULL;

-- Add GIN index for full-text search on name and description
CREATE INDEX IF NOT EXISTS idx_tenants_search_gin ON tenants USING gin(
  to_tsvector('spanish', COALESCE(name, '') || ' ' || COALESCE(description, ''))
) WHERE is_active = true;
