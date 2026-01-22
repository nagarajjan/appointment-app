"use client";

import React, { useState } from 'react';
import {
    format,
    addDays,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameDay,
    addWeeks,
    subWeeks,
    startOfDay,
    setHours,
    setMinutes,
    isBefore
} from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface CalendarAppointment {
    id: string;
    patientName: string;
    type: string;
    startTime: string | Date;
    endTime: string | Date;
    status: 'confirmed' | 'pending' | 'ai-match' | 'completed' | 'rejected' | string;
    details?: string;
}

interface CalendarViewProps {
    appointments: CalendarAppointment[];
    doctorId: string;
    onSlotClick: (dateStr: string, doctorId: string) => Promise<void>;
    initialDate?: string;
}

export default function CalendarView({ appointments, doctorId, onSlotClick, initialDate }: CalendarViewProps) {
    const [currentDate, setCurrentDate] = useState(initialDate ? new Date(initialDate) : new Date());
    const [view, setView] = useState<'week' | 'day'>('week');
    const [isAiMatchActive, setIsAiMatchActive] = useState(true);

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });

    const days = view === 'week'
        ? eachDayOfInterval({ start: weekStart, end: weekEnd })
        : [currentDate];

    // Time slots from 8 AM to 6 PM (10 hours)
    const startHour = 8;
    const endHour = 18;
    const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);

    const handlePrev = () => {
        if (view === 'week') setCurrentDate(subWeeks(currentDate, 1));
        else setCurrentDate(addDays(currentDate, -1));
    };

    const handleNext = () => {
        if (view === 'week') setCurrentDate(addWeeks(currentDate, 1));
        else setCurrentDate(addDays(currentDate, 1));
    };

    const handleSlotInteraction = async (day: Date, hour: number, minutes: number) => {
        const date = new Date(day);
        date.setHours(hour, minutes, 0, 0);

        // Prevent booking in the past
        if (isBefore(date, new Date())) {
            return;
        }

        await onSlotClick(date.toISOString(), doctorId);
    };

    return (
        <div className="flex flex-col h-full bg-background text-foreground overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold">
                        {view === 'day' ? format(currentDate, 'MMMM d, yyyy') : format(currentDate, 'MMMM yyyy')}
                    </h2>
                    <div className="flex items-center rounded-md border border-border bg-accent/50">
                        <button onClick={handlePrev} className="p-1 hover:bg-accent rounded-l-md"><ChevronLeft size={20} /></button>
                        <button onClick={() => setCurrentDate(new Date())} className="px-3 text-sm font-medium border-x border-border hover:bg-accent">Today</button>
                        <button onClick={handleNext} className="p-1 hover:bg-accent rounded-r-md"><ChevronRight size={20} /></button>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsAiMatchActive(!isAiMatchActive)}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1 border rounded-full text-xs font-medium transition-colors",
                            isAiMatchActive
                                ? "bg-brand-green/10 text-brand-green border-brand-green/20 hover:bg-brand-green/20"
                                : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                        )}
                    >
                        {isAiMatchActive ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                        {isAiMatchActive ? "AI Match Active" : "AI Match Inactive"}
                    </button>
                    <select
                        className="bg-background border border-border rounded-md px-3 py-1 text-sm bg-transparent"
                        value={view}
                        onChange={(e) => setView(e.target.value as 'week' | 'day')}
                    >
                        <option value="week">Week View</option>
                        <option value="day">Day View</option>
                    </select>
                </div>
            </div>

            {/* Grid Container */}
            <div className="flex-1 overflow-auto relative">
                <div className="min-w-[800px] relative">
                    {/* Header Row (Days) */}
                    <div className="grid border-b border-border sticky top-0 bg-background z-20"
                        style={{ gridTemplateColumns: `60px repeat(${days.length}, 1fr)` }}>
                        <div className="p-2 border-r border-border bg-card/50"></div> {/* Time Label Corner */}
                        {days.map(day => (
                            <div key={day.toISOString()} className={cn(
                                "p-2 text-center border-r border-border last:border-r-0",
                                isSameDay(day, new Date()) ? "bg-brand-cyan/10" : ""
                            )}>
                                <div className="text-xs text-muted-foreground uppercase">{format(day, 'EEE')}</div>
                                <div className={cn(
                                    "text-lg font-bold w-8 h-8 mx-auto flex items-center justify-center rounded-full mt-1",
                                    isSameDay(day, new Date()) ? "bg-brand-cyan text-white" : ""
                                )}>
                                    {format(day, 'd')}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Time Grid */}
                    <div className="relative">
                        {/* 1. Time Labels & Horizontal Dividers */}
                        {hours.map(hour => (
                            <div key={hour} className="grid h-20 border-b border-border"
                                style={{ gridTemplateColumns: `60px 1fr` }}>
                                <div className="text-xs text-muted-foreground text-right pr-2 pt-2 border-r border-border sticky left-0 bg-background z-10">
                                    {format(setHours(startOfDay(new Date()), hour), 'h a')}
                                </div>
                                <div className="col-start-2 relative w-full h-full">
                                    {/* Background columns for visual separation */}
                                    <div className="absolute inset-0 grid h-full w-full pointer-events-none" style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
                                        {days.map((day, idx) => (
                                            <div key={idx} className="border-r border-border last:border-r-0 h-full"></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* 2. Interactive Slots & Assignments Layer */}
                        <div className="absolute top-0 left-[60px] right-0 bottom-0 grid"
                            style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)`, gridTemplateRows: `repeat(${hours.length}, 80px)` }}>

                            {/* Render Clickable Slots */}
                            {days.map((day, dayIndex) => (
                                <div key={`slots-${dayIndex}`} className="relative h-full row-span-full" style={{ gridColumn: dayIndex + 1, gridRow: '1 / -1' }}>
                                    {hours.map((hour, hourIndex) => (
                                        <div key={`slot-${dayIndex}-${hour}`} className="h-20 absolute w-full" style={{ top: `${hourIndex * 80}px` }}>
                                            {/* Top Half (00-30) */}
                                            <div
                                                onClick={() => handleSlotInteraction(day, hour, 0)}
                                                className="absolute top-0 left-0 right-0 h-10 hover:bg-accent/30 cursor-pointer z-0"
                                                title={`${format(setHours(day, hour), 'h:00 a')} - Click to Book/Block`}
                                            />
                                            {/* Bottom Half (30-60) */}
                                            <div
                                                onClick={() => handleSlotInteraction(day, hour, 30)}
                                                className="absolute top-10 left-0 right-0 h-10 hover:bg-accent/30 cursor-pointer z-0 border-t border-dashed border-border/30"
                                                title={`${format(setMinutes(setHours(day, hour), 30), 'h:30 a')} - Click to Book/Block`}
                                            />
                                        </div>
                                    ))}

                                    {/* Render Appointments for this Day */}
                                    {appointments
                                        .filter(apt => isSameDay(new Date(apt.startTime), day))
                                        .filter(apt => apt.status !== 'REJECTED')
                                        .filter(apt => isAiMatchActive || apt.status !== 'ai-match')
                                        .map(apt => {
                                            const start = new Date(apt.startTime);
                                            const end = new Date(apt.endTime);

                                            // Calculate position relative to 8 AM start
                                            const startMinutesTotal = (start.getHours() * 60) + start.getMinutes();
                                            const endMinutesTotal = (end.getHours() * 60) + end.getMinutes();
                                            const calendarStartMinutes = startHour * 60;

                                            const topPx = ((startMinutesTotal - calendarStartMinutes) / 60) * 80;
                                            const heightPx = ((endMinutesTotal - startMinutesTotal) / 60) * 80;

                                            const isBlocked = apt.status === 'BLOCKED';

                                            return isBlocked ? (
                                                <div
                                                    key={apt.id}
                                                    className="absolute inset-x-1 rounded bg-muted/80 border border-muted-foreground/20 flex items-center justify-center cursor-pointer z-10"
                                                    style={{ top: `${topPx}px`, height: `${heightPx - 2}px` }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (!isBefore(start, new Date())) {
                                                            onSlotClick(apt.startTime.toString(), doctorId);
                                                        }
                                                    }}
                                                >
                                                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Blocked</span>
                                                </div>
                                            ) : (
                                                <Link
                                                    key={apt.id}
                                                    href={`/doctor/consultations/${apt.id}`}
                                                    className={cn(
                                                        "absolute inset-x-1 rounded p-2 text-xs border border-l-4 shadow-sm hover:z-20 hover:scale-[1.02] transition-all overflow-hidden z-10 block",
                                                        apt.status === 'ai-match' ? "bg-green-50/90 border-brand-green text-brand-green border-l-brand-green" :
                                                            (apt.status === 'confirmed' || apt.status === 'CONFIRMED') ? "bg-cyan-50/90 border-brand-cyan text-brand-cyan border-l-brand-cyan" :
                                                                (apt.status === 'pending' || apt.status === 'PENDING') ? "bg-yellow-50/90 border-yellow-500 text-yellow-700 border-l-yellow-500" :
                                                                    apt.status === 'COMPLETED' ? "bg-blue-50/90 border-blue-500 text-blue-700 border-l-blue-500" :
                                                                        "bg-card"
                                                    )}
                                                    style={{ top: `${topPx}px`, height: `${heightPx - 2}px` }}
                                                >
                                                    <div className="font-bold truncate flex items-center gap-1">
                                                        {apt.patientName}
                                                        {apt.status === 'ai-match' && (
                                                            <span className="text-[8px] bg-brand-green/20 px-1 rounded uppercase tracking-tighter">AI</span>
                                                        )}
                                                    </div>
                                                    <div className="text-[10px] opacity-90 truncate">{format(start, 'h:mm')} - {format(end, 'h:mm')}</div>
                                                </Link>
                                            );
                                        })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
