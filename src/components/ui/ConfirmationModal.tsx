'use client';

import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import Modal from './Modal';
import Button, { type ButtonVariant } from './Button';

export type ConfirmationVariant = 'danger' | 'warning' | 'info';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description?: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: ConfirmationVariant;
    isLoading?: boolean;
}

const VARIANT_ICON: Record<ConfirmationVariant, React.ReactNode> = {
    danger: <AlertTriangle className="h-5 w-5" />,
    warning: <AlertTriangle className="h-5 w-5" />,
    info: <Info className="h-5 w-5" />,
};

const VARIANT_ICON_CLASS: Record<ConfirmationVariant, string> = {
    danger: 'bg-danger/15 border-danger/30 text-danger',
    warning: 'bg-warning/15 border-warning/30 text-warning',
    info: 'bg-primary/15 border-primary/30 text-primary',
};

const VARIANT_CONFIRM_BUTTON: Record<ConfirmationVariant, ButtonVariant> = {
    danger: 'danger',
    warning: 'danger',
    info: 'primary',
};

/** Reusable confirmation dialog for any destructive/critical admin action — delete,
 *  suspend, role change, emergency queue transitions, etc. */
export default function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    isLoading = false,
}: ConfirmationModalProps) {
    return (
        <Modal
            open={isOpen}
            onClose={isLoading ? () => {} : onClose}
            labelledBy="confirmation-modal-title"
            title={title}
            description={description}
            icon={VARIANT_ICON[variant]}
            iconClassName={VARIANT_ICON_CLASS[variant]}
        >
            <div className="flex items-center justify-end gap-2 pt-1">
                <Button variant="secondary" onClick={onClose} disabled={isLoading}>
                    {cancelText}
                </Button>
                <Button variant={VARIANT_CONFIRM_BUTTON[variant]} onClick={onConfirm} isLoading={isLoading}>
                    {confirmText}
                </Button>
            </div>
        </Modal>
    );
}
