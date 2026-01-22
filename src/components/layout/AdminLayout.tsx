import React from 'react';
import { getAuthenticatedUser } from '@/lib/auth';
import AdminLayoutClient from './AdminLayoutClient';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getAuthenticatedUser();

    return (
        <AdminLayoutClient
            userName={user?.name || 'Admin'}
            userRole={user?.role || 'Administrator'}
        >
            {children}
        </AdminLayoutClient>
    );
}
