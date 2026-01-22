import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import SearchCases from './SearchCases';

export default async function DoctorSearchPage() {
    const user = await requireUser();

    if (user.role !== 'DOCTOR' || !user.doctorProfile) {
        return redirect('/');
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Search Cases</h2>
                <p className="text-muted-foreground">Search through your previous consultations by keyword</p>
            </div>

            <SearchCases doctorId={user.doctorProfile.id} />
        </div>
    );
}
