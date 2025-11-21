import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or Key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
    const spaceId = '744eb322-1515-481e-81ff-c18acefce7c6'; // QA Demo Space ID

    console.log('Seeding testimonial for space:', spaceId);

    const { data, error } = await supabase
        .from('testimonials')
        .insert({
            space_id: spaceId,
            author_name: 'Test User',
            rating: 5,
            content: 'This is a test testimonial seeded via script.',
            status: 'pending'
        });

    if (error) {
        console.error('Error seeding testimonial:', error);
    } else {
        console.log('Testimonial seeded successfully:', data);
    }
}

seed();
