import React from 'react';
import { getAuthenticatedUser } from '@/lib/auth';
import PatientLayoutClient from './PatientLayoutClient';

export default async function PatientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getAuthenticatedUser();

    return (
        <PatientLayoutClient
            userName={user?.name || 'Patient'}
            patientId={user?.id?.slice(0, 5) || '12345'}
        >
            {children}
        </PatientLayoutClient>
    );
}
