'use client';

import { useState } from 'react';
import { createAppointment } from '@/app/actions';
import { Loader2, Calendar as CalendarIcon, Clock, User, CheckCircle2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface Patient {
    id: string; // This is the profile ID
    user: {
        name: string;
        email: string;
    };
}

export default function DoctorBookingForm({ patients, doctorId }: { patients: Patient[], doctorId: string }) {
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

    const filteredPatients = patients.filter(p =>
        p.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        // The action will handle redirect, so we don't need to do much here unless error
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold">Schedule Appointment</h1>
                <p className="text-muted-foreground">Book a new consultation for a patient.</p>
            </div>

            <form action={createAppointment} onSubmit={() => setIsLoading(true)} className="space-y-8">
                <input type="hidden" name="doctorId" value={doctorId} />

                {/* Patient Selection */}
                <div className="space-y-4">
                    <label className="block text-sm font-medium">Select Patient</label>

                    {!selectedPatient ? (
                        <div className="space-y-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-brand-cyan focus:outline-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="border border-border rounded-lg max-h-[200px] overflow-y-auto bg-card">
                                {filteredPatients.length > 0 ? (
                                    filteredPatients.map(patient => (
                                        <div
                                            key={patient.id}
                                            onClick={() => setSelectedPatient(patient)}
                                            className="p-3 hover:bg-accent cursor-pointer flex items-center gap-3 transition-colors border-b border-border/50 last:border-0"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-xs">
                                                {patient.user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{patient.user.name}</p>
                                                <p className="text-xs text-muted-foreground">{patient.user.email}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                        No patients found.
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="p-4 border border-brand-cyan/30 bg-brand-cyan/5 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-brand-cyan text-white flex items-center justify-center font-bold">
                                    <User size={20} />
                                </div>
                                <div>
                                    <p className="font-medium">{selectedPatient.user.name}</p>
                                    <p className="text-sm text-muted-foreground">{selectedPatient.user.email}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedPatient(null)}
                                className="text-sm text-red-500 hover:underline"
                            >
                                Change
                            </button>
                            <input type="hidden" name="patientId" value={selectedPatient.id} />
                        </div>
                    )}
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium">Date</label>
                        <input
                            type="date"
                            name="date"
                            required
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full p-2.5 rounded-lg border border-input bg-background focus:ring-2 focus:ring-brand-cyan focus:outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium">Time</label>
                        <input
                            type="time"
                            name="time"
                            required
                            className="w-full p-2.5 rounded-lg border border-input bg-background focus:ring-2 focus:ring-brand-cyan focus:outline-none"
                        />
                    </div>
                </div>

                {/* Symptoms/Notes */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium">Symptoms / Reason for Visit</label>
                    <textarea
                        name="symptoms"
                        required
                        placeholder="e.g. Follow-up checkup, High fever..."
                        className="w-full p-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-brand-cyan focus:outline-none min-h-[100px]"
                    />
                </div>

                <div className="pt-4 flex items-center gap-4">
                    <Link href="/doctor/calendar" className="flex-1 py-3 text-center rounded-lg border border-border hover:bg-accent transition-colors">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={!selectedPatient || isLoading}
                        className="flex-1 py-3 bg-brand-cyan text-white rounded-lg font-medium hover:bg-brand-cyan/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {isLoading && <Loader2 className="animate-spin" size={18} />}
                        Schedule Appointment
                    </button>
                </div>
            </form>
        </div>
    );
}
