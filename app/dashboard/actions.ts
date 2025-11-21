'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

// Validation schema for creating a space
const createSpaceSchema = z.object({
    name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
    slug: z
        .string()
        .min(1, 'Slug is required')
        .max(100, 'Slug is too long')
        .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
    description: z.string().optional(),
});

export async function getSpaces() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const { data: spaces, error } = await supabase
        .from('spaces')
        .select(`
      *,
      testimonials:testimonials(count)
    `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching spaces:', error);
        return [];
    }

    return spaces || [];
}

export async function createSpace(formData: FormData) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    // Extract and validate form data
    const rawData = {
        name: formData.get('name') as string,
        slug: formData.get('slug') as string,
        description: formData.get('description') as string,
    };

    // Validate using Zod
    const validation = createSpaceSchema.safeParse(rawData);

    if (!validation.success) {
        return {
            error: validation.error.issues[0].message,
        };
    }

    const { name, slug, description } = validation.data;

    // Insert into database
    const { data, error } = await supabase
        .from('spaces')
        .insert({
            user_id: user.id,
            name,
            slug,
            description: description || null,
        })
        .select()
        .single();

    if (error) {
        // Handle unique constraint violation for slug
        if (error.code === '23505') {
            return {
                error: 'This slug is already taken. Please choose a different one.',
            };
        }
        console.error('Error creating space:', error);
        return {
            error: 'Failed to create space. Please try again.',
        };
    }

    revalidatePath('/dashboard');
    return { success: true, data };
}

// Validation schema for updating space settings
const updateSpaceSchema = z.object({
    name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
    logo_url: z.string().url('Invalid URL').optional().or(z.literal('')),
    brand_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
    widget_title: z.string().max(255).optional(),
    max_testimonials_display: z.number().int().min(1).max(100).optional(),
    website_url: z.string().url('Invalid URL').optional().or(z.literal('')),
});

export async function getSpace(id: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const { data: space, error } = await supabase
        .from('spaces')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

    if (error || !space) {
        redirect('/dashboard');
    }

    return space;
}

const testimonialSchema = z.object({
    rating: z.coerce.number().min(1).max(5),
    content: z.string().min(10).max(1000),
    author_name: z.string().min(2).max(100),
    author_email: z.string().email().optional().or(z.literal('')),
});

export async function submitTestimonial(spaceId: string, formData: FormData) {
    const supabase = await createClient();

    const rawData = {
        rating: formData.get('rating'),
        content: formData.get('content'),
        author_name: formData.get('author_name'),
        author_email: formData.get('author_email'),
    };

    const validation = testimonialSchema.safeParse(rawData);

    if (!validation.success) {
        return { error: validation.error.issues[0].message };
    }

    const { data, error } = await supabase
        .from('testimonials')
        .insert({
            space_id: spaceId,
            rating: validation.data.rating,
            content: validation.data.content,
            author_name: validation.data.author_name,
            author_email: validation.data.author_email || null,
            status: 'pending',
        })
        .select()
        .single();

    if (error) {
        console.error('Error submitting testimonial:', error);
        return { error: 'Failed to submit testimonial' };
    }

    return { success: true };
}

export async function getTestimonials(spaceId: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Verify user owns the space
    const { data: space } = await supabase
        .from('spaces')
        .select('id')
        .eq('id', spaceId)
        .eq('user_id', user.id)
        .single();

    if (!space) {
        return [];
    }

    const { data: testimonials, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('space_id', spaceId)
        .order('submitted_at', { ascending: false });

    if (error) {
        console.error('Error fetching testimonials:', error);
        return [];
    }

    return testimonials || [];
}

export async function updateTestimonialStatus(id: string, status: 'approved' | 'rejected') {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    // Verify user owns the space this testimonial belongs to
    const { data: testimonial } = await supabase
        .from('testimonials')
        .select('space_id, spaces!inner(user_id)')
        .eq('id', id)
        .single();

    if (!testimonial || (testimonial.spaces as any).user_id !== user.id) {
        return { error: 'Unauthorized' };
    }

    const { error } = await supabase
        .from('testimonials')
        .update({
            status,
            moderated_at: new Date().toISOString(),
            moderated_by: user.id,
        })
        .eq('id', id);

    if (error) {
        console.error('Error updating testimonial status:', error);
        return { error: 'Failed to update status' };
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function deleteTestimonial(id: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    // Verify user owns the space this testimonial belongs to
    const { data: testimonial } = await supabase
        .from('testimonials')
        .select('space_id, spaces!inner(user_id)')
        .eq('id', id)
        .single();

    if (!testimonial || (testimonial.spaces as any).user_id !== user.id) {
        return { error: 'Unauthorized' };
    }

    const { error } = await supabase.from('testimonials').delete().eq('id', id);

    if (error) {
        console.error('Error deleting testimonial:', error);
        return { error: 'Failed to delete testimonial' };
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function updateSpaceSettings(id: string, formData: FormData) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    // Verify user owns the space
    const { data: space } = await supabase
        .from('spaces')
        .select('id')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

    if (!space) {
        return { error: 'Unauthorized' };
    }

    // Extract and validate form data
    const rawData = {
        name: formData.get('name') as string,
        logo_url: formData.get('logo_url') as string,
        brand_color: formData.get('brand_color') as string,
        widget_title: formData.get('widget_title') as string,
        max_testimonials_display: parseInt(formData.get('max_testimonials_display') as string) || 12,
        website_url: formData.get('website_url') as string,
    };

    // Validate using Zod
    const validation = updateSpaceSchema.safeParse(rawData);

    if (!validation.success) {
        return {
            error: validation.error.issues[0].message,
        };
    }

    const { name, logo_url, brand_color, widget_title, max_testimonials_display, website_url } = validation.data;

    const { error } = await supabase
        .from('spaces')
        .update({
            name,
            logo_url: logo_url || null,
            brand_color: brand_color || '#3B82F6',
            widget_title: widget_title || 'What our customers say',
            max_testimonials_display,
            website_url: website_url || null,
        })
        .eq('id', id);

    if (error) {
        console.error('Error updating space:', error);
        return { error: 'Failed to update space settings' };
    }

    revalidatePath('/dashboard');
    revalidatePath(`/dashboard/spaces/${id}`);
    return { success: true };
}

export async function getSpaceAnalytics(spaceId: string) {
    const supabase = await createClient();

    // Fetch all testimonials for the space
    const { data: testimonials, error } = await supabase
        .from('testimonials')
        .select('rating, submitted_at')
        .eq('space_id', spaceId);

    if (error) {
        console.error('Error fetching analytics:', error);
        return { error: `Failed to fetch analytics: ${error.message}` };
    }

    const total = testimonials.length;
    const averageRating = total > 0
        ? testimonials.reduce((acc, t) => acc + t.rating, 0) / total
        : 0;

    // Calculate distribution
    const distribution = [0, 0, 0, 0, 0]; // 1 to 5 stars
    testimonials.forEach(t => {
        if (t.rating >= 1 && t.rating <= 5) {
            distribution[t.rating - 1]++;
        }
    });

    // Format distribution for Recharts
    // We want 5 stars at the top if vertical, but for bar chart 1-5 is standard.
    const chartData = distribution.map((count, index) => ({
        rating: `${index + 1} Stars`,
        count,
    }));

    return {
        total,
        averageRating,
        ratingDistribution: chartData,
    };
}

export async function getRecentActivity(spaceId: string) {
    const supabase = await createClient();

    // Fetch recent testimonials
    const { data: testimonials, error } = await supabase
        .from('testimonials')
        .select('id, author_name, rating, submitted_at, status')
        .eq('space_id', spaceId)
        .order('submitted_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error('Error fetching activity:', error);
        return [];
    }

    return testimonials.map(t => ({
        id: t.id,
        type: 'testimonial_submitted',
        description: `New ${t.rating}-star testimonial from ${t.author_name}`,
        timestamp: t.submitted_at,
        status: t.status
    }));
}
