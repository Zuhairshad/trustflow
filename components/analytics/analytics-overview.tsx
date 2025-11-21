'use client';

import { useEffect, useState } from 'react';
import { getSpaceAnalytics, getRecentActivity } from '@/app/dashboard/actions';
import { StatsCard } from './stats-card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Star, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

interface AnalyticsOverviewProps {
    spaceId: string;
}

interface AnalyticsData {
    total: number;
    averageRating: number;
    ratingDistribution: { rating: string; count: number }[];
}

interface ActivityItem {
    id: string;
    type: string;
    description: string;
    timestamp: string;
    status: string;
}

export function AnalyticsOverview({ spaceId }: AnalyticsOverviewProps) {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [activity, setActivity] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const [analyticsResult, activityResult] = await Promise.all([
                    getSpaceAnalytics(spaceId),
                    getRecentActivity(spaceId)
                ]);

                if (analyticsResult && 'error' in analyticsResult) {
                    setError(analyticsResult.error as string);
                } else {
                    setData(analyticsResult as AnalyticsData);
                }

                setActivity(activityResult);
            } catch (err) {
                setError('An unexpected error occurred');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [spaceId]);

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-[100px]" />
                                <Skeleton className="h-4 w-4 rounded-full" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-[60px] mb-2" />
                                <Skeleton className="h-3 w-[140px]" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Card className="col-span-4">
                        <CardHeader>
                            <Skeleton className="h-6 w-[150px] mb-2" />
                            <Skeleton className="h-4 w-[250px]" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-[240px] w-full" />
                        </CardContent>
                    </Card>
                    <Card className="col-span-3">
                        <CardHeader>
                            <Skeleton className="h-6 w-[150px] mb-2" />
                            <Skeleton className="h-4 w-[200px]" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-8">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="flex items-center">
                                        <div className="ml-4 space-y-1">
                                            <Skeleton className="h-4 w-[150px]" />
                                            <Skeleton className="h-3 w-[100px]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 border border-red-200 bg-red-50 text-red-800 rounded-md">
                <p className="font-semibold">Failed to load analytics</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    if (!data) {
        return <div>No data available.</div>;
    }

    return (
        <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
                <StatsCard
                    title="Total Testimonials"
                    value={data.total}
                    icon={MessageSquare}
                    description="All time submissions"
                />
                <StatsCard
                    title="Average Rating"
                    value={data.averageRating.toFixed(1)}
                    icon={Star}
                    description="Out of 5.0"
                />
                <StatsCard
                    title="Completion Rate"
                    value="100%"
                    icon={TrendingUp}
                    description="Calculated from views (Mock)"
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Rating Distribution</CardTitle>
                        <CardDescription>
                            Breakdown of star ratings from your customers
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.ratingDistribution}>
                                    <XAxis
                                        dataKey="rating"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `${value}`}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar
                                        dataKey="count"
                                        fill="currentColor"
                                        radius={[4, 4, 0, 0]}
                                        className="fill-primary"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>
                            Latest actions on your space
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {/* Mock activity feed for now, or we can fetch it */}
                            <div className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">
                                        New testimonial submitted
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Just now
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">
                                        Settings updated
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        2 hours ago
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
