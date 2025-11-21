'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Copy } from 'lucide-react';

interface EmbedCodeGeneratorProps {
    spaceSlug: string;
}

export function EmbedCodeGenerator({ spaceSlug }: EmbedCodeGeneratorProps) {
    const [copied, setCopied] = useState(false);

    // This is the script that users will embed.
    // We'll need to serve 'widget.js' from our public folder.
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://trustflow.app';
    const code = `
<!-- TrustFlow Widget -->
<div id="trustflow-widget" data-space="${spaceSlug}"></div>
<script src="${origin}/widget.js" async></script>
`.trim();

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Embed Code</CardTitle>
                <CardDescription>
                    Copy and paste this code into your website's HTML where you want the testimonials to appear.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative">
                    <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg text-sm overflow-x-auto font-mono">
                        <code>{code}</code>
                    </pre>
                    <Button
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={handleCopy}
                    >
                        {copied ? (
                            <>
                                <Check className="h-4 w-4 mr-2" />
                                Copied
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy Code
                            </>
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
