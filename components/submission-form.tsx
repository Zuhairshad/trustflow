'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { submitTestimonial } from '@/app/dashboard/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const testimonialSchema = z.object({
    rating: z.number().min(1, 'Please select a rating').max(5),
    content: z.string().min(10, 'Testimonial must be at least 10 characters').max(1000, 'Testimonial must be less than 1000 characters'),
    author_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    author_email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
    consent: z.boolean().refine((val) => val === true, 'You must give your consent to submit'),
});

type TestimonialFormValues = z.infer<typeof testimonialSchema>;

interface SubmissionFormProps {
    spaceId: string;
    spaceName: string;
    websiteUrl?: string | null;
}

export function SubmissionForm({ spaceId, spaceName, websiteUrl }: SubmissionFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [redirecting, setRedirecting] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        reset,
    } = useForm<TestimonialFormValues>({
        resolver: zodResolver(testimonialSchema),
        defaultValues: {
            rating: 0,
            content: '',
            author_name: '',
            author_email: '',
            consent: false,
        },
    });

    const onSubmit = async (data: TestimonialFormValues) => {
        setIsSubmitting(true);
        setError(null);

        const formData = new FormData();
        formData.append('rating', data.rating.toString());
        formData.append('content', data.content);
        formData.append('author_name', data.author_name);
        if (data.author_email) formData.append('author_email', data.author_email);

        const result = await submitTestimonial(spaceId, formData);

        if (result?.error) {
            setError(result.error);
            setIsSubmitting(false);
        } else {
            setIsSuccess(true);
            setIsSubmitting(false);
            reset();
            setRating(0);

            if (websiteUrl) {
                setRedirecting(true);
                setTimeout(() => {
                    window.location.href = websiteUrl;
                }, 3000);
            }
        }
    };

    const handleRatingChange = (value: number) => {
        setRating(value);
        setValue('rating', value, { shouldValidate: true });
    };

    if (isSuccess) {
        return (
            <Card className="w-full max-w-md mx-auto">
                <CardHeader className="text-center">
                    <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <Star className="w-6 h-6 text-green-600 fill-green-600" />
                    </div>
                    <CardTitle>Thank You!</CardTitle>
                    <CardDescription>
                        Your testimonial for {spaceName} has been submitted successfully.
                        {redirecting && (
                            <span className="block mt-2 text-blue-600">
                                Redirecting to website...
                            </span>
                        )}
                    </CardDescription>
                </CardHeader>
                <CardFooter className="justify-center">
                    {!redirecting && (
                        <Button onClick={() => setIsSuccess(false)} variant="outline">
                            Submit Another
                        </Button>
                    )}
                </CardFooter>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>Write a Testimonial</CardTitle>
                <CardDescription>
                    Share your experience with {spaceName}.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {error && (
                        <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                            {error}
                        </div>
                    )}

                    {/* Rating */}
                    <div className="space-y-2">
                        <Label>Rating</Label>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className="focus:outline-none transition-transform hover:scale-110"
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => handleRatingChange(star)}
                                >
                                    <Star
                                        className={`w-8 h-8 ${star <= (hoverRating || rating)
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-gray-300'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        {errors.rating && (
                            <p className="text-sm text-destructive">{errors.rating.message}</p>
                        )}
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                        <Label htmlFor="content">Your Review</Label>
                        <Textarea
                            id="content"
                            placeholder="What did you like best?"
                            className="min-h-[100px]"
                            {...register('content')}
                        />
                        {errors.content && (
                            <p className="text-sm text-destructive">{errors.content.message}</p>
                        )}
                    </div>

                    {/* Author Name */}
                    <div className="space-y-2">
                        <Label htmlFor="author_name">Your Name</Label>
                        <Input
                            id="author_name"
                            placeholder="John Doe"
                            {...register('author_name')}
                        />
                        {errors.author_name && (
                            <p className="text-sm text-destructive">{errors.author_name.message}</p>
                        )}
                    </div>

                    {/* Author Email */}
                    <div className="space-y-2">
                        <Label htmlFor="author_email">Email (Optional)</Label>
                        <Input
                            id="author_email"
                            type="email"
                            placeholder="john@example.com"
                            {...register('author_email')}
                        />
                        {errors.author_email && (
                            <p className="text-sm text-destructive">{errors.author_email.message}</p>
                        )}
                    </div>

                    {/* Consent */}
                    <div className="flex items-start space-x-2">
                        <Checkbox
                            id="consent"
                            checked={false}
                            onCheckedChange={(checked) => setValue('consent', checked as boolean, { shouldValidate: true })}
                        />
                        <div className="grid gap-1.5 leading-none">
                            <Label
                                htmlFor="consent"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                I give permission to use this testimonial across social channels and other marketing efforts.
                            </Label>
                            {errors.consent && (
                                <p className="text-sm text-destructive">{errors.consent.message}</p>
                            )}
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Submitting...' : 'Send Testimonial'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
