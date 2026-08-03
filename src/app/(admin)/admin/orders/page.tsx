'use client';

import React from 'react';
import OrderManagementTable from '@/components/admin/orders/OrderManagementTable';

export default function AdminOrdersPage() {
    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Order Management</h1>
                <p className="text-xs text-muted">Search, filter, and act on every order platform-wide.</p>
            </div>

            <OrderManagementTable />
        </div>
    );
}
