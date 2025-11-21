// TypeScript types for Supabase database tables
// These types match the database schema defined in supabase/schema.sql

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

// ============================================================================
// Database Types
// ============================================================================

export interface Database {
    public: {
        Tables: {
            spaces: {
                Row: Space;
                Insert: SpaceInsert;
                Update: SpaceUpdate;
            };
            testimonials: {
                Row: Testimonial;
                Insert: TestimonialInsert;
                Update: TestimonialUpdate;
            };
            embed_analytics: {
                Row: EmbedAnalytics;
                Insert: EmbedAnalyticsInsert;
                Update: EmbedAnalyticsUpdate;
            };
        };
    };
}

// ============================================================================
// Space Types
// ============================================================================

export interface Space {
    id: string;
    user_id: string;
    name: string;
    slug: string;
    description: string | null;
    logo_url: string | null;
    brand_color: string;
    widget_title: string;
    widget_layout: 'grid' | 'carousel' | 'masonry';
    max_testimonials_display: number;
    website_url: string | null; // Added website_url
    created_at: string;
    updated_at: string;
}

export interface SpaceInsert {
    id?: string;
    user_id: string;
    name: string;
    slug: string;
    description?: string | null;
    logo_url?: string | null;
    brand_color?: string;
    widget_title?: string;
    widget_layout?: 'grid' | 'carousel' | 'masonry';
    max_testimonials_display?: number;
    website_url?: string | null; // Added website_url
    created_at?: string;
    updated_at?: string;
}

export interface SpaceUpdate {
    id?: string;
    user_id?: string;
    name?: string;
    slug?: string;
    description?: string | null;
    logo_url?: string | null;
    brand_color?: string;
    widget_title?: string;
    widget_layout?: 'grid' | 'carousel' | 'masonry';
    max_testimonials_display?: number;
    website_url?: string | null; // Added website_url
    created_at?: string;
    updated_at?: string;
}

// ============================================================================
// Testimonial Types
// ============================================================================

export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface Testimonial {
    id: string;
    space_id: string;
    author_name: string;
    author_email: string | null;
    author_avatar_url: string | null;
    author_title: string | null;
    author_company: string | null;
    rating: number;
    content: string;
    status: TestimonialStatus;
    moderated_at: string | null;
    moderated_by: string | null;
    submitted_at: string;
    ip_address: string | null;
    user_agent: string | null;
    display_order: number;
}

export interface TestimonialInsert {
    id?: string;
    space_id: string;
    author_name: string;
    author_email?: string | null;
    author_avatar_url?: string | null;
    author_title?: string | null;
    author_company?: string | null;
    rating: number;
    content: string;
    status?: TestimonialStatus;
    moderated_at?: string | null;
    moderated_by?: string | null;
    submitted_at?: string;
    ip_address?: string | null;
    user_agent?: string | null;
    display_order?: number;
}

export interface TestimonialUpdate {
    id?: string;
    space_id?: string;
    author_name?: string;
    author_email?: string | null;
    author_avatar_url?: string | null;
    author_title?: string | null;
    author_company?: string | null;
    rating?: number;
    content?: string;
    status?: TestimonialStatus;
    moderated_at?: string | null;
    moderated_by?: string | null;
    submitted_at?: string;
    ip_address?: string | null;
    user_agent?: string | null;
    display_order?: number;
}

// ============================================================================
// Embed Analytics Types
// ============================================================================

export type AnalyticsEventType = 'impression' | 'click' | 'expand';

export interface EmbedAnalytics {
    id: string;
    space_id: string;
    event_type: AnalyticsEventType;
    referrer_url: string | null;
    recorded_at: string;
}

export interface EmbedAnalyticsInsert {
    id?: string;
    space_id: string;
    event_type: AnalyticsEventType;
    referrer_url?: string | null;
    recorded_at?: string;
}

export interface EmbedAnalyticsUpdate {
    id?: string;
    space_id?: string;
    event_type?: AnalyticsEventType;
    referrer_url?: string | null;
    recorded_at?: string;
}

// ============================================================================
// Utility Types
// ============================================================================

// Type for testimonials with space information (for joins)
export interface TestimonialWithSpace extends Testimonial {
    space: Space;
}

// Type for spaces with testimonial counts
export interface SpaceWithStats extends Space {
    total_testimonials: number;
    pending_testimonials: number;
    approved_testimonials: number;
}

// Type for widget API response
export interface WidgetData {
    config: {
        title: string;
        layout: 'grid' | 'carousel' | 'masonry';
        brandColor: string;
    };
    testimonials: Array<{
        id: string;
        author_name: string;
        author_avatar_url: string | null;
        author_title: string | null;
        author_company: string | null;
        rating: number;
        content: string;
    }>;
}
