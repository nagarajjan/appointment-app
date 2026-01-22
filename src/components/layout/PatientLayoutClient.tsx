"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Home, Calendar, Search, History, Settings, LogOut, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logoutUser } from '@/app/actions';

interface PatientLayoutClientProps {
    children: React.ReactNode;
    userName: string;
    patientId: string;
}

export default function PatientLayoutClient({ children, userName, patientId }: PatientLayoutClientProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <div className="flex h-screen bg-background">
            {/* Mobile Sidebar Overlay */}
            {isMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden animate-in fade-in duration-200"
                    onClick={toggleMenu}
                />
            )}

            {/* Sidebar (Desktop & Mobile) */}
            <aside className={cn(
                "fixed inset-y-0 left-0 bg-card border-r border-border w-64 z-50 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 flex flex-col",
                isMenuOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-cyan to-brand-green bg-clip-text text-transparent">
                        MediFlow
                    </h1>
                    <button onClick={toggleMenu} className="md:hidden text-muted-foreground p-2 -mr-2">
                        <X size={24} />
                    </button>
                </div>
                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    <NavItem href="/patient" icon={<Home size={20} />} label="Overview" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/patient/book" icon={<Search size={20} />} label="Find Doctor" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/patient/appointments" icon={<Calendar size={20} />} label="My Appointments" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/patient/history" icon={<History size={20} />} label="Medical History" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/patient/settings" icon={<Settings size={20} />} label="Settings" onClick={() => setIsMenuOpen(false)} />
                </nav>
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center text-brand-green font-bold">
                            {userName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-sm font-medium truncate max-w-[120px]">{userName}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[120px]">PID: {patientId}</p>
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
            <main className="flex-1 flex flex-col overflow-hidden w-full">
                <header className="h-16 border-b border-border flex items-center justify-between px-4 md:px-6 bg-card/50 backdrop-blur-sm shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleMenu}
                            className="p-2 -ml-2 text-muted-foreground md:hidden hover:bg-accent rounded-md transition-colors"
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-lg font-semibold truncate">Patient Portal</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/patient/book" className="px-3 md:px-4 py-2 bg-brand-cyan text-white rounded-lg text-xs md:text-sm font-medium hover:bg-brand-cyan/90 transition-colors shrink-0">
                            Book Now
                        </Link>
                    </div>
                </header>
                <div className="flex-1 overflow-auto p-4 md:p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick?: () => void }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-accent hover:text-foreground text-muted-foreground"
            )}
        >
            {icon}
            {label}
        </Link>
    );
}
