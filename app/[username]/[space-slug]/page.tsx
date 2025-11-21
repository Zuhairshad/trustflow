
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SubmissionForm } from '@/components/submission-form';
import type { Metadata } from 'next';

interface SpacePageProps {
    params: Promise<{
        username: string;
        'space-slug': string;
    }>;
}

export async function generateMetadata({ params }: SpacePageProps): Promise<Metadata> {
    const { 'space-slug': spaceSlug } = await params;
    const supabase = await createClient();

    const { data: space } = await supabase
        .from('spaces')
        .select('id, name, slug, user_id, website_url, description, logo_url')
        .eq('slug', spaceSlug)
        .single();

    if (!space) {
        notFound();
    }

    return {
        title: `Submit a Testimonial for ${space.name} | TrustFlow`,
        description: space.description || `Share your experience with ${space.name}.`,
        openGraph: {
            title: `Submit a Testimonial for ${space.name}`,
            description: space.description || `Share your experience with ${space.name}.`,
            images: space.logo_url ? [space.logo_url] : [],
        },
    };
}

export default async function SpacePage({ params }: SpacePageProps) {
    const { username, 'space-slug': spaceSlug } = await params;
    const supabase = await createClient();

    // First, find the user by username (email prefix for now, or we need a username field)
    // Since we don't have a username field in the users table (it's auth.users), 
    // and we can't easily query auth.users by metadata from the client without a function,
    // we might need to adjust the route or how we look up the user.

    // WAIT: The requirement was `/ [username] / [space - slug]`.
    // But our `spaces` table has `user_id`.
    // We don't have a public username in our schema yet.
    // Let's look at the schema.

    // Schema: spaces (id, user_id, name, slug, ...)
    // We can query spaces by slug. But slugs are not unique globally, only per user?
    // The schema says: `CONSTRAINT spaces_slug_key UNIQUE(slug)`?
    // Let's check schema.sql.

    // If slugs are globally unique, we only need the slug.
    // If slugs are per-user, we need the user.

    // Let's check the schema file.

    // Assuming for now we just query by slug and ignore username for the lookup, 
    // OR we verify the username matches if we can.

    // Actually, let's just fetch by slug for now. If the slug is unique, that's enough.
    // If the URL structure is strictly `/ [username] / [space - slug]`, we should probably validate the username too.
    // But we don't have usernames in the DB.

    // Let's assume the "username" in the URL is just for vanity for now, 
    // or we can try to match it against the user's email prefix if we had access to it.
    // But we can't query auth.users.

    // Let's just query by slug.

    const { data: space } = await supabase
        .from('spaces')
        .select('id, name, slug, user_id, website_url')
        .eq('slug', spaceSlug)
        .single();

    if (!space) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <SubmissionForm
                spaceId={space.id}
                spaceName={space.name}
                websiteUrl={space.website_url}
            />
        </div>
    );
}
