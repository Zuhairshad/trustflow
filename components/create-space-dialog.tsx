'use client';

import { useState } from 'react';
import { createSpace } from '@/app/dashboard/actions';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface CreateSpaceDialogProps {
    children: React.ReactNode;
}

export function CreateSpaceDialog({ children }: CreateSpaceDialogProps) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setError(null);

        const result = await createSpace(formData);

        if (result?.error) {
            setError(result.error);
            setIsLoading(false);
        } else {
            setOpen(false);
            setIsLoading(false);
        }
    }

    function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
        const name = e.target.value;
        const slugInput = document.getElementById('slug') as HTMLInputElement;
        if (slugInput && !slugInput.dataset.manuallyEdited) {
            // Auto-generate slug from name
            const slug = name
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim();
            slugInput.value = slug;
        }
    }

    function handleSlugChange(e: React.ChangeEvent<HTMLInputElement>) {
        const slugInput = e.target;
        slugInput.dataset.manuallyEdited = 'true';
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Create New Space</DialogTitle>
                    <DialogDescription>
                        Create a new space to collect and manage testimonials for a product or service.
                    </DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4 mt-4">
                    {error && (
                        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="My Product"
                            required
                            disabled={isLoading}
                            onChange={handleNameChange}
                        />
                        <p className="text-xs text-muted-foreground">
                            The name of your product or service
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="slug">
                            Slug <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="slug"
                            name="slug"
                            placeholder="my-product"
                            required
                            disabled={isLoading}
                            onChange={handleSlugChange}
                            pattern="[a-z0-9\-]+"
                        />
                        <p className="text-xs text-muted-foreground">
                            URL-friendly identifier (lowercase, numbers, and hyphens only)
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Describe your space..."
                            disabled={isLoading}
                            rows={3}
                        />
                        <p className="text-xs text-muted-foreground">
                            Optional description for internal use
                        </p>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Creating...' : 'Create Space'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
