"use client";

import React, { useState } from 'react';
import { Plus, Building2, Trash2 } from 'lucide-react';
import { adminCreateDepartment, adminDeleteDepartment } from '@/app/actions';

interface Department {
    id: string;
    name: string;
    _count?: {
        doctors: number;
    };
}

export default function DepartmentsManagement({ initialDepartments }: { initialDepartments: Department[] }) {
    const [departments, setDepartments] = useState(initialDepartments);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (id: string) => {
        setIsDeleting(true);
        try {
            await adminDeleteDepartment(id);
            setDeleteId(null);
            window.location.reload();
        } catch (e: any) {
            alert(e.message || "Error deleting department.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Departments</h2>
                    <p className="text-muted-foreground">Manage hospital departments.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    <Plus size={18} />
                    Add Department
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {departments.map((dept) => (
                    <div key={dept.id} className="rounded-xl border border-border bg-card p-6 shadow-sm flex items-start gap-4 relative group">
                        <div className="p-3 bg-primary/10 rounded-lg text-primary">
                            <Building2 size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">{dept.name}</h3>
                            <p className="text-sm text-muted-foreground">
                                {dept._count?.doctors || 0} Doctors
                            </p>
                        </div>
                        <button
                            onClick={() => setDeleteId(dept.id)}
                            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            title="Delete Department"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-background rounded-xl p-6 w-full max-w-md shadow-lg border border-border animate-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold mb-4">Add Department</h3>
                        <form action={async (formData) => {
                            try {
                                await adminCreateDepartment(formData);
                                setIsAddModalOpen(false);
                                window.location.reload();
                            } catch (e: any) {
                                alert(e.message || "Error creating department.");
                            }
                        }} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Department Name</label>
                                <input name="name" required className="w-full px-3 py-2 border rounded-lg bg-background" placeholder="e.g. Cardiology" />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-accent"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-background rounded-xl p-6 w-full max-w-md shadow-lg border border-border animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="p-3 bg-destructive/10 rounded-full text-destructive">
                                <Trash2 size={32} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">Delete Department?</h3>
                                <p className="text-muted-foreground mt-2">
                                    Are you sure you want to delete this department? This action cannot be undone and will remove all associated symptom mappings.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={() => setDeleteId(null)}
                                disabled={isDeleting}
                                className="px-4 py-2 border border-border rounded-lg hover:bg-accent disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteId)}
                                disabled={isDeleting}
                                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 disabled:opacity-50 flex items-center gap-2"
                            >
                                {isDeleting ? "Deleting..." : "Delete Department"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
