"use client";

import { useState, useEffect } from 'react';
import { MoreHorizontal, Edit, Trash2, Power, Loader2, Save, X, User as UserIcon, FileText } from 'lucide-react';
import { updateUser, toggleUserStatus, deleteUser, getUserDetails } from '@/app/actions/access-actions';
import { hasPermission } from '@/lib/permissions';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    phone?: string | null;
    address?: string | null;
}

interface UserActionsProps {
    user: User;
    currentUserRole: string;
}

export default function UserActions({ user, currentUserRole }: UserActionsProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    if (!hasPermission(currentUserRole, 'MANAGE_USERS')) {
        return <span className="text-muted-foreground text-xs">Read-only</span>;
    }

    const handleToggleStatus = async () => {
        if (!confirm(`Are you sure you want to ${((user as any).isActive) ? 'deactivate' : 'activate'} this user?`)) return;

        setIsLoading(true);
        try {
            const res = await toggleUserStatus(user.id, !(user as any).isActive);
            if (!res.success) {
                alert(res.error);
            } else {
                router.refresh();
            }
        } finally {
            setIsLoading(false);
            setIsOpen(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

        setIsLoading(true);
        try {
            const res = await deleteUser(user.id);
            if (!res.success) {
                alert(res.error);
            } else {
                router.refresh();
            }
        } finally {
            setIsLoading(false);
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={isLoading}
                className="p-2 hover:bg-muted rounded-full transition-colors"
                title="Actions"
            >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-md shadow-lg z-20 py-1 text-sm bg-white dark:bg-zinc-950">
                        <button
                            onClick={() => { setIsEditModalOpen(true); setIsOpen(false); }}
                            className="flex w-full items-center px-4 py-2 hover:bg-muted text-left"
                        >
                            <Edit className="mr-2 h-4 w-4" /> Edit Details
                        </button>
                        <button
                            onClick={handleToggleStatus}
                            className={`flex w-full items-center px-4 py-2 hover:bg-muted text-left ${user.isActive ? 'text-amber-600' : 'text-green-600'}`}
                        >
                            <Power className="mr-2 h-4 w-4" /> {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                            onClick={handleDelete}
                            className="flex w-full items-center px-4 py-2 hover:bg-red-50 text-red-600 text-left"
                        >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </button>
                    </div>
                </>
            )}

            {isEditModalOpen && (
                <EditUserModal
                    userId={user.id}
                    initialName={user.name}
                    role={user.role}
                    email={user.email}
                    onClose={() => setIsEditModalOpen(false)}
                />
            )}
        </div>
    );
}

function EditUserModal({ userId, initialName, role, email, onClose }: { userId: string, initialName: string, role: string, email: string, onClose: () => void }) {
    const [activeTab, setActiveTab] = useState<'basic' | 'profile'>('basic');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: initialName,
        phone: '',
        address: '',
        // Doctor
        qualification: '',
        experience: 0,
        bio: '',
        departmentId: '',
        // Patient
        dob: '',
        guardianName: '',
        guardianContact: ''
    });

    useEffect(() => {
        // Fetch full details
        getUserDetails(userId).then(res => {
            if (res.success && res.user) {
                const u = res.user;
                // Safely handle potential missing nested properties
                const docProfile = (u as any).doctorProfile || {};
                const patProfile = (u as any).patientProfile || {};

                setFormData({
                    name: u.name,
                    phone: u.phone || '',
                    address: u.address || '',
                    qualification: docProfile.qualification || '',
                    experience: docProfile.experience || 0,
                    bio: docProfile.bio || '',
                    departmentId: docProfile.departmentId || '',
                    dob: u.dob ? new Date(u.dob).toISOString().split('T')[0] : '',
                    guardianName: patProfile.guardianName || '',
                    guardianContact: patProfile.guardianRelation || '' // mapped to relation or contact depending on schema, let's use relation field for contact or just add a field if needed. Schema has guardianContact
                });

                // Correction: Schema has guardianContact
                if (patProfile.guardianContact) {
                    setFormData(prev => ({ ...prev, guardianContact: patProfile.guardianContact }));
                }
            }
            setLoading(false);
        });
    }, [userId]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateUser(userId, formData);
            onClose();
        } catch (e) {
            alert('Failed to save');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                <div className="bg-card w-full max-w-md p-6 rounded-lg flex justify-center">
                    <Loader2 className="animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-lg rounded-lg shadow-xl border border-border bg-white dark:bg-zinc-950 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-border">
                    <h3 className="text-lg font-semibold">Edit User: {formData.name}</h3>
                    <button onClick={onClose}><X className="h-5 w-5" /></button>
                </div>

                <div className="flex border-b border-border px-6">
                    <button
                        onClick={() => setActiveTab('basic')}
                        className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'basic' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                    >
                        <UserIcon className="inline mr-2 h-4 w-4" />
                        Basic Info
                    </button>
                    {(role === 'DOCTOR' || role === 'PATIENT') && (
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                        >
                            <FileText className="inline mr-2 h-4 w-4" />
                            {role === 'DOCTOR' ? 'Doctor Profile' : 'Patient Profile'}
                        </button>
                    )}
                </div>

                <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4">
                    {activeTab === 'basic' && (
                        <>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" required />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Email</label>
                                <input type="text" value={email} disabled className="p-2 border rounded-md w-full bg-muted border-input" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Role</label>
                                <input type="text" value={role} disabled className="p-2 border rounded-md w-full bg-muted border-input" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Phone</label>
                                <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Address</label>
                                <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" rows={3} />
                            </div>
                        </>
                    )}

                    {activeTab === 'profile' && role === 'DOCTOR' && (
                        <>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Qualifications</label>
                                <input type="text" value={formData.qualification} onChange={e => setFormData({ ...formData, qualification: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Experience (Years)</label>
                                <input type="number" value={formData.experience} onChange={e => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Bio</label>
                                <textarea value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" rows={3} />
                            </div>
                        </>
                    )}

                    {activeTab === 'profile' && role === 'PATIENT' && (
                        <>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Date of Birth</label>
                                <input type="date" value={formData.dob} onChange={e => setFormData({ ...formData, dob: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Guardian Name (Optional)</label>
                                <input type="text" value={formData.guardianName} onChange={e => setFormData({ ...formData, guardianName: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Guardian Contact</label>
                                <input type="text" value={formData.guardianContact} onChange={e => setFormData({ ...formData, guardianContact: e.target.value })} className="p-2 border rounded-md w-full border-input bg-background" />
                            </div>
                        </>
                    )}
                </form>

                <div className="p-6 border-t border-border flex justify-end gap-2 bg-muted/20">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md border border-input bg-background">Cancel</button>
                    <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md flex items-center gap-2 hover:opacity-90">
                        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
