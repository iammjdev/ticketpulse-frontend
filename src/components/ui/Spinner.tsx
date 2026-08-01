import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const SIZE_CLASS = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
} as const;

export default function Spinner({
    size = 'md',
    className,
}: {
    size?: keyof typeof SIZE_CLASS;
    className?: string;
}) {
    return <Loader2 className={cn(SIZE_CLASS[size], 'animate-spin text-primary', className)} />;
}
