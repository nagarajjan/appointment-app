"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Users, Building2, BarChart3, Activity, Shield, Settings, LogOut, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logoutUser } from '@/app/actions';

interface AdminLayoutClientProps {
    children: React.ReactNode;
    userName: string;
    userRole: string;
}

export default function AdminLayoutClient({ children, userName, userRole }: AdminLayoutClientProps) {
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
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                        MediFlow Admin
                    </h1>
                    <button onClick={toggleMenu} className="md:hidden text-muted-foreground p-2 -mr-2">
                        <X size={24} />
                    </button>
                </div>
                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    <NavItem href="/admin" icon={<LayoutDashboard size={20} />} label="Overview" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/doctors" icon={<Users size={20} />} label="Doctors" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/departments" icon={<Building2 size={20} />} label="Departments" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/analytics" icon={<BarChart3 size={20} />} label="Analytics" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/symptoms" icon={<Activity size={20} />} label="Symptoms" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/access" icon={<Shield size={20} />} label="Access Control" onClick={() => setIsMenuOpen(false)} />
                    <NavItem href="/admin/settings" icon={<Settings size={20} />} label="System Settings" onClick={() => setIsMenuOpen(false)} />
                </nav>
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-400/20 flex items-center justify-center text-orange-500 font-bold">
                            {userName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-sm font-medium">{userName}</p>
                            <p className="text-xs text-muted-foreground">{userRole}</p>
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
                        <h2 className="text-lg font-semibold truncate">Management Portal</h2>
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
