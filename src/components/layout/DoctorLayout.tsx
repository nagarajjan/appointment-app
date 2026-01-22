import React from 'react';
import Link from 'next/link';
import { Home, Calendar, Users, FileText, Settings, User, Search, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logoutUser } from '@/app/actions';
import { getAuthenticatedUser } from '@/lib/auth';

export default async function DoctorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getAuthenticatedUser();

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-cyan to-brand-green bg-clip-text text-transparent">
                        MediFlow
                    </h1>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    <NavItem href="/doctor" icon={<Home size={20} />} label="Dashboard" active />
                    <NavItem href="/doctor/calendar" icon={<Calendar size={20} />} label="My Schedule" />
                    <NavItem href="/doctor/search" icon={<Search size={20} />} label="Search Cases" />
                    <NavItem href="/doctor/patients" icon={<Users size={20} />} label="My Patients" />
                    <NavItem href="/doctor/consultations" icon={<FileText size={20} />} label="Consultations" />
                    <NavItem href="/doctor/settings" icon={<Settings size={20} />} label="Settings" />
                </nav>
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                            DL
                        </div>
                        <div>
                            <p className="text-sm font-medium">{user?.name || 'Doctor'}</p>
                            <p className="text-xs text-muted-foreground">{user?.doctorProfile?.department?.name || 'Specialist'}</p>
                        </div>
                    </div>
                    <form action={logoutUser} className="mt-4">
                        <button type="submit" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-red-50 text-red-600 hover:text-red-700">
                            <LogOut size={20} />
                            Logout
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold">Doctor Portal</h2>
                    <div className="flex items-center gap-4">
                        <Link href="/doctor/appointments/new" className="px-4 py-2 bg-brand-green text-white rounded-lg text-sm font-medium hover:bg-brand-green/90 transition-colors">
                            New Appointment
                        </Link>
                    </div>
                </header>
                <div className="flex-1 overflow-auto p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
    return (
        <Link
            href={href}
            className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-accent hover:text-foreground",
                // Simple active check logic can be improved with usePathname later
                // For now relying on hover/default style
                "text-muted-foreground"
            )}
        >
            {icon}
            {label}
        </Link>
    );
}
