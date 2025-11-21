import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { Star } from 'lucide-react';

interface EmbedPageProps {
    params: Promise<{
        'space-slug': string;
    }>;
}

export default async function EmbedPage({ params }: EmbedPageProps) {
    const { 'space-slug': spaceSlug } = await params;
    const supabase = await createClient();

    const { data: space } = await supabase
        .from('spaces')
        .select('id, name, widget_title, brand_color, widget_layout')
        .eq('slug', spaceSlug)
        .single();

    if (!space) {
        notFound();
    }

    const { data: testimonials } = await supabase
        .from('testimonials')
        .select('*')
        .eq('space_id', space.id)
        .eq('status', 'approved')
        .order('submitted_at', { ascending: false })
        .limit(12);

    return (
        <div className="font-sans antialiased">
            <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-slate-900">{space.widget_title}</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {testimonials?.map((t) => (
                    <div
                        key={t.id}
                        className="p-4 rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow"
                    >
                        <div className="flex gap-1 mb-2">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-4 h-4 ${i < t.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                                />
                            ))}
                        </div>
                        <p className="text-sm mb-4 leading-relaxed text-slate-700">{t.content}</p>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                {t.author_name.charAt(0)}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900">{t.author_name}</p>
                                {t.author_title && (
                                    <p className="text-xs text-slate-500">{t.author_title}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Resize script to notify parent */}
            <script dangerouslySetInnerHTML={{
                __html: `
          const sendHeight = () => {
            const height = document.body.scrollHeight;
            window.parent.postMessage({ type: 'trustflow-resize', height }, '*');
          };
          window.addEventListener('load', sendHeight);
          window.addEventListener('resize', sendHeight);
          // Send initial height
          sendHeight();
        `
            }} />
        </div>
    );
}
