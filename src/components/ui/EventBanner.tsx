import React from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventBannerProps {
    src?: string | null;
    alt?: string;
    className?: string;
}

/** Renders an event banner/poster <img>, falling back to a gradient placeholder badge
 *  when the URL is missing or empty — never passes src="" to the browser. */
export default function EventBanner({ src, alt = '', className }: EventBannerProps) {
    if (src && src.trim().length > 0) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={src} alt={alt} className={className} />;
    }

    return (
        <div className={cn('grid place-items-center bg-gradient-to-br from-primary/20 to-accent/20', className)}>
            <ImageOff className="h-1/3 w-1/3 text-muted" />
        </div>
    );
}
