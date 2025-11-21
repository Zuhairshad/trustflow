'use client';

import { useState } from 'react';
import { Space } from '@/types/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateSpaceSettings } from '@/app/dashboard/actions';
import { toast } from 'sonner';

interface SpaceSettingsProps {
    space: Space;
    onSuccess?: () => void;
}

export function SpaceSettings({ space, onSuccess }: SpaceSettingsProps) {
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setError(null);

        const result = await updateSpaceSettings(space.id, formData);

        if (result?.error) {
            setError(result.error);
            toast.error(result.error);
            setIsLoading(false);
        } else {
            toast.success('Settings updated successfully');
            setIsLoading(false);
            onSuccess?.();
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Space Settings</CardTitle>
                <CardDescription>Update your space configuration and branding</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Space Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={space.name}
                            required
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">The display name for your space</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="logo_url">Logo URL</Label>
                        <Input
                            id="logo_url"
                            name="logo_url"
                            type="url"
                            defaultValue={space.logo_url || ''}
                            placeholder="https://example.com/logo.png"
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Optional logo to display in the widget
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="website_url">Website URL (Redirect after submission)</Label>
                        <Input
                            id="website_url"
                            name="website_url"
                            type="url"
                            defaultValue={space.website_url || ''}
                            placeholder="https://my-product.com"
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Users will be redirected here after submitting a testimonial
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="brand_color">Brand Color</Label>
                        <div className="flex items-center gap-3">
                            <Input
                                id="brand_color"
                                name="brand_color"
                                type="color"
                                defaultValue={space.brand_color}
                                disabled={isLoading}
                                className="w-20 h-10 cursor-pointer"
                            />
                            <Input
                                type="text"
                                value={space.brand_color}
                                readOnly
                                disabled={isLoading}
                                className="flex-1"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Primary color for the widget theme
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="widget_title">Widget Title</Label>
                        <Input
                            id="widget_title"
                            name="widget_title"
                            defaultValue={space.widget_title}
                            placeholder="What our customers say"
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Heading displayed in the widget
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="max_testimonials_display">Max Testimonials to Display</Label>
                        <Input
                            id="max_testimonials_display"
                            name="max_testimonials_display"
                            type="number"
                            min="1"
                            max="100"
                            defaultValue={space.max_testimonials_display}
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Maximum number of testimonials shown in the widget (1-100)
                        </p>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
