import React from 'react';
import { cn } from '@/lib/utils';
import Spinner from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

const VARIANT_CLASS: Record<ButtonVariant, string> = {
    primary: 'bg-gradient-to-r from-accent to-primary text-white shadow-lg shadow-accent/20 hover:opacity-90',
    secondary: 'bg-surface hover:bg-line/40 border border-line text-ink',
    danger: 'bg-danger hover:opacity-90 text-white shadow-lg shadow-danger/20',
    ghost: 'bg-transparent hover:bg-surface-alt text-ink',
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    isLoading?: boolean;
}

export default function Button({
    variant = 'primary',
    isLoading = false,
    disabled,
    className,
    children,
    ...rest
}: ButtonProps) {
    return (
        <button
            type="button"
            disabled={disabled || isLoading}
            className={cn(
                'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed',
                VARIANT_CLASS[variant],
                className
            )}
            {...rest}
        >
            {isLoading && <Spinner size="sm" className={variant === 'secondary' || variant === 'ghost' ? undefined : 'text-white'} />}
            {children}
        </button>
    );
}
