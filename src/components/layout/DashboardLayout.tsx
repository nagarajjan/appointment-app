import React from 'react';
import Link from 'next/link';
import { Home, Calendar, Users, FileText, Settings, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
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
                    <NavItem href="/dashboard" icon={<Home size={20} />} label="Dashboard" active />
                    <NavItem href="/dashboard/calendar" icon={<Calendar size={20} />} label="Calendar" />
                    <NavItem href="/dashboard/patients" icon={<Users size={20} />} label="Patients" />
                    <NavItem href="/dashboard/consultations" icon={<FileText size={20} />} label="Consultations" />
                    <NavItem href="/dashboard/settings" icon={<Settings size={20} />} label="Settings" />
                </nav>
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                            DL
                        </div>
                        <div>
                            <p className="text-sm font-medium">Dr. Lee</p>
                            <p className="text-xs text-muted-foreground">Cardiology</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold">Dashboard</h2>
                    <div className="flex items-center gap-4">
                        {/* Add notifications/search later */}
                        <button className="px-4 py-2 bg-brand-green text-white rounded-lg text-sm font-medium hover:bg-brand-green/90 transition-colors">
                            New Appointment
                        </button>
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
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                    ? "bg-brand-cyan/10 text-brand-cyan"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
        >
            {icon}
            {label}
        </Link>
    );
}
