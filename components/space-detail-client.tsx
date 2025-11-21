'use client';

import { useState } from 'react';
import { Space, Testimonial } from '@/types/supabase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { TestimonialsTable } from './space-detail-client/testimonials-table';
import { SpaceSettings } from './space-detail-client/space-settings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnalyticsOverview } from './analytics/analytics-overview';
import { WidgetPreview } from './widget/widget-preview';
import { EmbedCodeGenerator } from './widget/embed-code-generator';

interface SpaceDetailClientProps {
    space: Space;
    testimonials: Testimonial[];
    username: string;
}

export function SpaceDetailClient({ space, testimonials, username }: SpaceDetailClientProps) {
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const embedCode = `<div id="trustflow-widget" data-space="${space.slug}"></div>\n<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/widget.js"></script>`;
    const publicLink = typeof window !== 'undefined' ? `${window.location.origin}/${username}/${space.slug}` : `/${username}/${space.slug}`;

    const handleCopyEmbed = () => {
        navigator.clipboard.writeText(embedCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const totalTestimonials = testimonials.length;
    const pendingTestimonials = testimonials.filter((t) => t.status === 'pending').length;
    const approvedTestimonials = testimonials.filter((t) => t.status === 'approved').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{space.name}</h1>
                    <p className="text-muted-foreground mt-1">/{space.slug}</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2" asChild>
                        <a href={publicLink} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            Public Page
                        </a>
                    </Button>
                    <Button onClick={handleCopyEmbed} className="gap-2">
                        {copied ? (
                            <>
                                <Check className="h-4 w-4" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4" />
                                Copy Embed Code
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
                    <TabsTrigger value="widget">Widget</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>



                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-4">
                    <AnalyticsOverview spaceId={space.id} />
                </TabsContent>

                {/* Testimonials Tab */}
                <TabsContent value="testimonials">
                    <TestimonialsTable testimonials={testimonials} />
                </TabsContent>



                {/* Widget Tab */}
                <TabsContent value="widget" className="space-y-6">
                    <EmbedCodeGenerator spaceSlug={space.slug} />
                    <WidgetPreview space={space} testimonials={testimonials} />
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings">
                    <SpaceSettings space={space} onSuccess={() => setActiveTab('overview')} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
