import { getSpaces } from './actions';
import { SpacesGrid } from '@/components/spaces-grid';
import { CreateSpaceDialog } from '@/components/create-space-dialog';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function DashboardPage() {
    const spaces = await getSpaces();

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Spaces</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your testimonial collection spaces
                    </p>
                </div>
                <CreateSpaceDialog>
                    <Button size="lg" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Create Space
                    </Button>
                </CreateSpaceDialog>
            </div>

            {spaces.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-6">
                        <Plus className="h-10 w-10 text-primary" />
                    </div>
                    <h2 className="text-2xl font-semibold mb-2">Create your first space</h2>
                    <p className="text-muted-foreground text-center max-w-md mb-6">
                        Spaces help you organize testimonials for different products or services.
                        Get started by creating your first space.
                    </p>
                    <CreateSpaceDialog>
                        <Button size="lg" className="gap-2">
                            <Plus className="h-4 w-4" />
                            Create Space
                        </Button>
                    </CreateSpaceDialog>
                </div>
            ) : (
                <SpacesGrid spaces={spaces} />
            )}
        </div>
    );
}
