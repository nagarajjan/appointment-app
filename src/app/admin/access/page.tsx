import React from 'react';
import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Shield, Check, X } from 'lucide-react';
import UserActions from '@/components/admin/UserActions';

export const dynamic = 'force-dynamic';

export default async function AdminAccessPage() {
    const user = await requireUser();
    if (user.role !== 'INSTITUTION_ADMIN' && user.role !== 'SUPER_ADMIN') {
        return redirect('/');
    }

    // Fetch all users to verify roles access
    // In a real app with thousands of users, we would need pagination and search.
    const users = await prisma.user.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Access Control</h2>
            <p className="text-muted-foreground">Monitor user roles and system access.</p>

            <div className="rounded-md border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">User</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">Role</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground whitespace-nowrap">Access Level</th>
                                <th className="px-4 py-3 font-medium text-muted-foreground text-right whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                                    <td className="px-4 py-3">
                                        <div className="font-medium flex items-center gap-2">
                                            {u.name}
                                            {!(u as any).isActive && (
                                                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-red-100 text-red-600 font-bold uppercase tracking-wider">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-muted-foreground">{u.email}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${u.role === 'DOCTOR' ? 'bg-blue-100 text-blue-800' :
                                            u.role === 'INSTITUTION_ADMIN' ? 'bg-purple-100 text-purple-800' :
                                                u.role === 'MANAGEMENT' ? 'bg-amber-100 text-amber-800' :
                                                    u.role === 'SUPER_ADMIN' ? 'bg-red-100 text-red-800' :
                                                        'bg-gray-100 text-gray-800'
                                            }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground text-xs">
                                        {u.role === 'SUPER_ADMIN' ? 'Full System Control' :
                                            u.role === 'INSTITUTION_ADMIN' ? 'Institution Management' :
                                                u.role === 'MANAGEMENT' ? 'Analytics & Logs' :
                                                    u.role === 'DOCTOR' ? 'Patient Care' : 'Patient Portal'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <UserActions user={u as any} currentUserRole={user.role} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
