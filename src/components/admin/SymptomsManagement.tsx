"use client";

import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit2, Check, X, AlertCircle } from 'lucide-react';
import { adminCreateSymptom, adminUpdateSymptom, adminDeleteSymptom } from '@/app/actions/symptom-actions';
import { cn } from '@/lib/utils';

interface Department {
    id: string;
    name: string;
}

interface SymptomMapping {
    id: string;
    department: Department;
}

interface Symptom {
    id: string;
    name: string;
    mappings: SymptomMapping[];
}

interface Props {
    initialSymptoms: Symptom[];
    departments: Department[];
}

export default function SymptomsManagement({ initialSymptoms, departments }: Props) {
    const [symptoms, setSymptoms] = useState(initialSymptoms);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSymptom, setEditingSymptom] = useState<Symptom | null>(null);

    // Form state
    const [name, setName] = useState('');
    const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const filteredSymptoms = symptoms.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const openAddModal = () => {
        setEditingSymptom(null);
        setName('');
        setSelectedDepts([]);
        setIsModalOpen(true);
    };

    const openEditModal = (s: Symptom) => {
        setEditingSymptom(s);
        setName(s.name);
        setSelectedDepts(s.mappings.map(m => m.department.id));
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || selectedDepts.length === 0) return;

        setIsSubmitting(true);
        try {
            if (editingSymptom) {
                const res = await adminUpdateSymptom(editingSymptom.id, name, selectedDepts);
                if (res.success) {
                    window.location.reload();
                } else {
                    alert(res.error);
                }
            } else {
                const res = await adminCreateSymptom(name, selectedDepts);
                if (res.success) {
                    window.location.reload();
                } else {
                    alert(res.error);
                }
            }
        } catch (error) {
            alert('An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this symptom?')) return;
        try {
            const res = await adminDeleteSymptom(id);
            if (res.success) {
                setSymptoms(symptoms.filter(s => s.id !== id));
            }
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const toggleDept = (deptId: string) => {
        setSelectedDepts(prev =>
            prev.includes(deptId)
                ? prev.filter(id => id !== deptId)
                : [...prev, deptId]
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Symptom Mapping</h2>
                    <p className="text-muted-foreground">Map symptoms to departments for intelligent routing.</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    <Plus size={18} />
                    Add Symptom
                </button>
            </div>

            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input
                    type="text"
                    placeholder="Search symptoms..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background"
                />
            </div>

            <div className="rounded-md border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-4 py-3 font-medium text-muted-foreground">Symptom Name</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground">Mapped Departments</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSymptoms.length > 0 ? filteredSymptoms.map((s) => (
                                <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                    <td className="px-4 py-3 font-medium">{s.name}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {s.mappings.map(m => (
                                                <span key={m.id} className="px-2 py-0.5 bg-brand-cyan/10 text-brand-cyan text-xs font-medium rounded-full">
                                                    {m.department.name}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(s)}
                                                className="p-1.5 hover:bg-muted rounded-md text-muted-foreground"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(s.id)}
                                                className="p-1.5 hover:bg-red-100 text-red-600 rounded-md"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground italic">
                                        No symptoms found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-background rounded-xl p-6 w-full max-w-md shadow-lg border border-border animate-in fade-in zoom-in duration-200">
                        <h3 className="text-xl font-bold mb-4">{editingSymptom ? 'Edit Symptom' : 'Add New Symptom'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1.5">Symptom Name</label>
                                <input
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Heartburn, Headache, etc."
                                    className="w-full px-4 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-brand-cyan outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5">Map to Departments</label>
                                <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-1">
                                    {departments.map(d => (
                                        <button
                                            key={d.id}
                                            type="button"
                                            onClick={() => toggleDept(d.id)}
                                            className={cn(
                                                "px-3 py-2 rounded-lg border text-sm text-left transition-all",
                                                selectedDepts.includes(d.id)
                                                    ? "bg-brand-cyan/10 border-brand-cyan text-brand-cyan"
                                                    : "bg-muted/50 border-transparent text-muted-foreground hover:border-border"
                                            )}
                                        >
                                            {d.name}
                                        </button>
                                    ))}
                                </div>
                                {selectedDepts.length === 0 && (
                                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                                        <AlertCircle size={12} /> Select at least one department
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors text-sm font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !name || selectedDepts.length === 0}
                                    className="px-6 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors text-sm font-medium disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Saving...' : editingSymptom ? 'Update Mapping' : 'Create Mapping'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
