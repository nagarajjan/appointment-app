"use client";

import React, { useState } from 'react';
import { Plus, Search, MoreHorizontal, Check, X, Ban, Trash2 } from 'lucide-react';
import { adminCreateDoctor, adminUpdateDoctorStatus } from '@/app/actions';

interface Doctor {
    id: string; // User ID
    name: string;
    email: string;
    doctorProfile?: {
        id: string; // Profile ID
        status: string;
        qualification: string | null;
        experience: number | null;
        department: {
            id: string;
            name: string;
        };
    } | null;
}

interface Department {
    id: string;
    name: string;
}

export default function DoctorsManagement({ initialDoctors, departments }: { initialDoctors: any[], departments: Department[] }) {
    const [doctors, setDoctors] = useState(initialDoctors);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Filter
    const filteredDoctors = doctors.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleStatusChange = async (profileId: string, status: string) => {
        if (!confirm(`Are you sure you want to change status to ${status}?`)) return;
        try {
            await adminUpdateDoctorStatus(profileId, status);
            // Optimistic update or refresh? Actions revalidate path, but client state might need manual refresh or router.refresh() if using router.
            // For now, simpler to reload or just assume success if no error?
            window.location.reload();
        } catch (e) {
            alert('Failed to update status');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Doctors Management</h2>
                    <p className="text-muted-foreground">Manage medical staff and their permissions.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    <Plus size={18} />
                    Add New Doctor
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                    type="text"
                    placeholder="Search doctors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background"
                />
            </div>

            {/* List */}
            <div className="rounded-md border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left min-w-[500px]">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">Name</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">Department</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">Status</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground text-right whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDoctors.map((doc) => (
                                <tr key={doc.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{doc.name}</div>
                                        <div className="text-xs text-muted-foreground">{doc.email}</div>
                                    </td>
                                    <td className="px-4 py-3">{doc.doctorProfile?.department.name || '-'}</td>
                                    <td className="px-4 py-3">
                                        <span className={getStatusBadgeClass(doc.doctorProfile?.status)}>
                                            {doc.doctorProfile?.status || 'UNKNOWN'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        {doc.doctorProfile && (
                                            <div className="flex justify-end gap-2">
                                                {doc.doctorProfile.status === 'ACTIVE' && (
                                                    <button
                                                        onClick={() => handleStatusChange(doc.doctorProfile!.id, 'DISABLED')}
                                                        className="p-1 hover:bg-yellow-100 text-yellow-600 rounded" title="Disable"
                                                    >
                                                        <Ban size={16} />
                                                    </button>
                                                )}
                                                {doc.doctorProfile.status === 'DISABLED' && (
                                                    <button
                                                        onClick={() => handleStatusChange(doc.doctorProfile!.id, 'ACTIVE')}
                                                        className="p-1 hover:bg-green-100 text-green-600 rounded" title="Activate"
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                )}
                                                {doc.doctorProfile.status !== 'REMOVED' && (
                                                    <button
                                                        onClick={() => handleStatusChange(doc.doctorProfile!.id, 'REMOVED')}
                                                        className="p-1 hover:bg-red-100 text-red-600 rounded" title="Remove"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Add Modal */}
                {isAddModalOpen && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-background rounded-xl p-6 w-full max-w-md shadow-lg border border-border">
                            <h3 className="text-lg font-bold mb-4">Add New Doctor</h3>
                            <form action={async (formData) => {
                                try {
                                    await adminCreateDoctor(formData);
                                    setIsAddModalOpen(false);
                                    window.location.reload();
                                } catch (e) {
                                    alert("Error creating doctor. Email might be in use.");
                                }
                            }} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Name</label>
                                    <input name="name" required className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Email</label>
                                    <input name="email" type="email" required className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Department</label>
                                    <select name="departmentId" required className="w-full px-3 py-2 border rounded-lg bg-background">
                                        <option value="">Select Department</option>
                                        {departments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Qualification</label>
                                    <input name="qualification" className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Experience (Years)</label>
                                    <input name="experience" type="number" className="w-full px-3 py-2 border rounded-lg" />
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        className="px-4 py-2 border border-border rounded-lg"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90"
                                    >
                                        Create Doctor
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function getStatusBadgeClass(status?: string) {
    switch (status) {
        case 'ACTIVE': return 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800';
        case 'DISABLED': return 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800';
        case 'REMOVED': return 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800';
        default: return 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800';
    }
}
