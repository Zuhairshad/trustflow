import { getSpace, getTestimonials } from '../../actions';
import { SpaceDetailClient } from '@/components/space-detail-client';

import { createClient } from '@/lib/supabase/server';

export default async function SpaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const space = await getSpace(id);
    const testimonials = await getTestimonials(id);
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Derive username from email (fallback to 'user' if not found)
    const username = user?.email?.split('@')[0] || 'user';

    return <SpaceDetailClient space={space} testimonials={testimonials} username={username} />;
}
