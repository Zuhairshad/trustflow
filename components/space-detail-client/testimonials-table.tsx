'use client';

import { useState } from 'react';
import { Testimonial } from '@/types/supabase';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Check, X, Trash2, Star } from 'lucide-react';
import { updateTestimonialStatus, deleteTestimonial } from '@/app/dashboard/actions';
import { format } from 'date-fns';

interface TestimonialsTableProps {
    testimonials: Testimonial[];
}

export function TestimonialsTable({ testimonials }: TestimonialsTableProps) {
    const [loading, setLoading] = useState<string | null>(null);

    const handleApprove = async (id: string) => {
        setLoading(id);
        await updateTestimonialStatus(id, 'approved');
        setLoading(null);
    };

    const handleReject = async (id: string) => {
        setLoading(id);
        await updateTestimonialStatus(id, 'rejected');
        setLoading(null);
    };

    const handleDelete = async (id: string) => {
        setLoading(id);
        await deleteTestimonial(id);
        setLoading(null);
    };

    if (testimonials.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4 border rounded-lg bg-muted/20">
                <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">No testimonials yet</h3>
                    <p className="text-muted-foreground max-w-md">
                        Share your submission link to start collecting testimonials from your customers.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Rating</TableHead>
                        <TableHead>Content</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {testimonials.map((testimonial) => (
                        <TableRow key={testimonial.id}>
                            <TableCell>
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                    ))}
                                </div>
                            </TableCell>
                            <TableCell className="max-w-md">
                                <p className="line-clamp-2 text-sm">{testimonial.content}</p>
                            </TableCell>
                            <TableCell>
                                <div>
                                    <p className="font-medium text-sm">{testimonial.author_name}</p>
                                    {testimonial.author_title && (
                                        <p className="text-xs text-muted-foreground">{testimonial.author_title}</p>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                                {format(new Date(testimonial.submitted_at), 'MMM d, yyyy')}
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant={
                                        testimonial.status === 'approved'
                                            ? 'default'
                                            : testimonial.status === 'rejected'
                                                ? 'destructive'
                                                : 'secondary'
                                    }
                                >
                                    {testimonial.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                    {testimonial.status !== 'approved' && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleApprove(testimonial.id)}
                                            disabled={loading === testimonial.id}
                                            className="h-8 gap-1"
                                        >
                                            <Check className="h-3.5 w-3.5" />
                                            Approve
                                        </Button>
                                    )}
                                    {testimonial.status !== 'rejected' && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleReject(testimonial.id)}
                                            disabled={loading === testimonial.id}
                                            className="h-8 gap-1"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                            Reject
                                        </Button>
                                    )}
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                disabled={loading === testimonial.id}
                                                className="h-8 gap-1 text-destructive hover:text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Delete
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Delete testimonial?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete this
                                                    testimonial.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(testimonial.id)}
                                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
