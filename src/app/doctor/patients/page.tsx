import React from 'react';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Search, Filter } from 'lucide-react';

export default async function DoctorPatientsPage() {
    const user = await requireUser();
    if (user.role !== 'DOCTOR' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    // Fetch patients with correct schema relations
    const patients = await prisma.patientProfile.findMany({
        include: {
            user: true,
            appointments: {
                orderBy: { startTime: 'desc' },
                take: 1
            }
        },
        take: 20
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">My Patients</h2>
                    <p className="text-muted-foreground">Manage and view your patient records.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input
                        type="text"
                        placeholder="Search patients..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background"
                    />
                </div>
                <button className="p-2 border border-input rounded-lg hover:bg-accent text-muted-foreground">
                    <Filter size={20} />
                </button>
            </div>

            {/* Patient List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {patients.length > 0 ? (
                    patients.map((patient) => (
                        <div key={patient.id} className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-full bg-brand-cyan/10 text-brand-cyan flex items-center justify-center font-bold text-lg">
                                    {(patient.user.name || 'U').charAt(0)}
                                </div>
                                {/* Removed Insurance Provider badge as it is not in schema */}
                            </div>

                            <h3 className="font-semibold text-lg mb-1">{patient.user.name}</h3>
                            <p className="text-sm text-muted-foreground mb-4">{patient.user.email}</p>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between pb-2 border-b border-border/50">
                                    <span className="text-muted-foreground">DOB</span>
                                    <span>{patient.user.dob ? new Date(patient.user.dob).toLocaleDateString() : 'N/A'}</span>
                                </div>
                                <div className="flex justify-between pb-2 border-b border-border/50">
                                    <span className="text-muted-foreground">Last Visit</span>
                                    <span>{patient.appointments && patient.appointments[0] ? new Date(patient.appointments[0].startTime).toLocaleDateString() : 'None'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">National ID</span>
                                    <span>{patient.user.nationalId || 'N/A'}</span>
                                </div>
                            </div>

                            <button className="w-full mt-4 py-2 bg-brand-cyan/10 text-brand-cyan rounded-lg font-medium hover:bg-brand-cyan/20 transition-colors text-sm">
                                View Profile
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                        No patients found.
                    </div>
                )}
            </div>
        </div>
    );
}
