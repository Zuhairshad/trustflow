'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { MessageSquare } from 'lucide-react';

interface Space {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    created_at: string;
    testimonials: { count: number }[];
}

interface SpacesGridProps {
    spaces: Space[];
}

export function SpacesGrid({ spaces }: SpacesGridProps) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space) => {
                const testimonialCount = space.testimonials?.[0]?.count || 0;

                return (
                    <Link key={space.id} href={`/dashboard/spaces/${space.id}`}>
                        <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer group">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="group-hover:text-primary transition-colors">
                                            {space.name}
                                        </CardTitle>
                                        <CardDescription className="mt-1.5">
                                            /{space.slug}
                                        </CardDescription>
                                    </div>
                                </div>
                                {space.description && (
                                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                                        {space.description}
                                    </p>
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <MessageSquare className="h-4 w-4" />
                                    <span>
                                        {testimonialCount} {testimonialCount === 1 ? 'testimonial' : 'testimonials'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                );
            })}
        </div>
    );
}
