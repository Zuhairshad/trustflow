'use client';

import { useState } from 'react';
import { Space, Testimonial } from '@/types/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WidgetPreviewProps {
    space: Space;
    testimonials: Testimonial[];
}

export function WidgetPreview({ space, testimonials }: WidgetPreviewProps) {
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [layout, setLayout] = useState<'grid' | 'list'>('grid');

    // Filter approved testimonials only for the preview (simulating real widget)
    // If no approved, show pending just for preview purposes so they see something?
    // Better to show what will actually appear.
    const displayTestimonials = testimonials.filter(t => t.status === 'approved');

    // If no approved testimonials, maybe show some mock ones or the pending ones with a badge?
    // Let's show pending ones with a "Preview" badge if list is empty, to encourage them.
    const hasApproved = displayTestimonials.length > 0;
    const previewTestimonials = hasApproved ? displayTestimonials : testimonials.slice(0, 3);

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            {/* Controls */}
            <Card className="lg:col-span-1 h-fit">
                <CardHeader>
                    <CardTitle>Customization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="theme-mode">Dark Mode</Label>
                        <Switch
                            id="theme-mode"
                            checked={theme === 'dark'}
                            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Layout</Label>
                        <Select value={layout} onValueChange={(v: 'grid' | 'list') => setLayout(v)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="grid">Grid</SelectItem>
                                <SelectItem value="list">List</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Preview Area */}
            <Card className="lg:col-span-2 bg-gray-100/50 dark:bg-gray-900/50 border-dashed">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Live Preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className={cn(
                        "p-6 rounded-lg transition-colors duration-300 min-h-[400px]",
                        theme === 'dark' ? 'bg-slate-950 text-slate-50' : 'bg-white text-slate-900',
                        "border shadow-sm"
                    )}>
                        <div className="mb-6 text-center">
                            <h2 className="text-2xl font-bold">{space.widget_title}</h2>
                        </div>

                        {previewTestimonials.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                No testimonials to display yet.
                            </div>
                        ) : (
                            <div className={cn(
                                "gap-4",
                                layout === 'grid' ? "grid md:grid-cols-2" : "flex flex-col max-w-2xl mx-auto"
                            )}>
                                {previewTestimonials.map((t) => (
                                    <div
                                        key={t.id}
                                        className={cn(
                                            "p-4 rounded-lg border",
                                            theme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-gray-50 border-gray-100"
                                        )}
                                    >
                                        <div className="flex gap-1 mb-2">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={cn(
                                                        "w-4 h-4",
                                                        i < t.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        <p className="text-sm mb-4 leading-relaxed opacity-90">{t.content}</p>
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                                                theme === 'dark' ? "bg-slate-800" : "bg-gray-200"
                                            )}>
                                                {t.author_name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold">{t.author_name}</p>
                                                {t.author_title && (
                                                    <p className="text-xs opacity-70">{t.author_title}</p>
                                                )}
                                            </div>
                                        </div>
                                        {!hasApproved && (
                                            <div className="mt-2 text-xs text-amber-500 font-medium">
                                                Preview (Pending Approval)
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
