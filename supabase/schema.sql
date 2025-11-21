-- TrustFlow Database Schema
-- Run this SQL in your Supabase SQL Editor

-- ============================================================================
-- TABLES
-- ============================================================================

-- 1. Spaces Table
-- A "Space" represents a testimonial collection point (e.g., for a specific product or service)
CREATE TABLE spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  logo_url TEXT,
  brand_color VARCHAR(7) DEFAULT '#3B82F6', -- Hex color for widget theming
  
  -- Widget customization
  widget_title VARCHAR(255) DEFAULT 'What our customers say',
  widget_layout VARCHAR(20) DEFAULT 'grid', -- 'grid', 'carousel', 'masonry'
  max_testimonials_display INTEGER DEFAULT 12,
  website_url TEXT, -- Redirect URL after submission
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT spaces_slug_check CHECK (slug ~ '^[a-z0-9-]+$')
);

-- 2. Testimonials Table
-- Stores individual testimonials submitted by end-users
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  
  -- Testimonial content
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255), -- Optional, for follow-up
  author_avatar_url TEXT,
  author_title VARCHAR(255), -- e.g., "CEO at Company"
  author_company VARCHAR(255),
  
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  
  -- Moderation
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  moderated_at TIMESTAMPTZ,
  moderated_by UUID REFERENCES auth.users(id),
  
  -- Metadata
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET, -- For spam prevention
  user_agent TEXT,
  
  -- Display order (for manual sorting)
  display_order INTEGER DEFAULT 0
);

-- 3. Embed Analytics Table (Optional - Future Enhancement)
-- Track widget impressions and interactions
CREATE TABLE embed_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL, -- 'impression', 'click', 'expand'
  referrer_url TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Spaces indexes
CREATE INDEX idx_spaces_user_id ON spaces(user_id);
CREATE INDEX idx_spaces_slug ON spaces(slug);

-- Testimonials indexes
CREATE INDEX idx_testimonials_space_id ON testimonials(space_id);
CREATE INDEX idx_testimonials_status ON testimonials(status);
CREATE INDEX idx_testimonials_space_status ON testimonials(space_id, status);

-- Analytics indexes
CREATE INDEX idx_analytics_space_id ON embed_analytics(space_id);
CREATE INDEX idx_analytics_recorded_at ON embed_analytics(recorded_at);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE embed_analytics ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Spaces Policies
-- ----------------------------------------------------------------------------

-- Users can view their own spaces
CREATE POLICY "Users can view own spaces"
  ON spaces FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own spaces
CREATE POLICY "Users can create own spaces"
  ON spaces FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own spaces
CREATE POLICY "Users can update own spaces"
  ON spaces FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own spaces
CREATE POLICY "Users can delete own spaces"
  ON spaces FOR DELETE
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Testimonials Policies
-- ----------------------------------------------------------------------------

-- Users can view testimonials for their spaces
CREATE POLICY "Users can view testimonials for their spaces"
  ON testimonials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = testimonials.space_id
      AND spaces.user_id = auth.uid()
    )
  );

-- Anyone can submit testimonials (public submission)
CREATE POLICY "Anyone can submit testimonials"
  ON testimonials FOR INSERT
  WITH CHECK (true);

-- Users can update testimonials for their spaces
CREATE POLICY "Users can update testimonials for their spaces"
  ON testimonials FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = testimonials.space_id
      AND spaces.user_id = auth.uid()
    )
  );

-- Users can delete testimonials for their spaces
CREATE POLICY "Users can delete testimonials for their spaces"
  ON testimonials FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = testimonials.space_id
      AND spaces.user_id = auth.uid()
    )
  );

-- Public can view approved testimonials (for widget)
CREATE POLICY "Public can view approved testimonials"
  ON testimonials FOR SELECT
  USING (status = 'approved');

-- ----------------------------------------------------------------------------
-- Analytics Policies
-- ----------------------------------------------------------------------------

-- Users can view analytics for their spaces
CREATE POLICY "Users can view analytics for their spaces"
  ON embed_analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM spaces
      WHERE spaces.id = embed_analytics.space_id
      AND spaces.user_id = auth.uid()
    )
  );

-- Anyone can insert analytics (public widget tracking)
CREATE POLICY "Anyone can insert analytics"
  ON embed_analytics FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on spaces table
CREATE TRIGGER update_spaces_updated_at
  BEFORE UPDATE ON spaces
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- INITIAL DATA (Optional)
-- ============================================================================

-- You can add seed data here if needed
-- Example:
-- INSERT INTO spaces (user_id, name, slug, description) VALUES
--   ('your-user-id', 'My First Space', 'my-first-space', 'A demo space for testing');
