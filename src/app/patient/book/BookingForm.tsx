'use client';

import { useState } from 'react';
import { bookAppointment, analyzeSymptoms, getDoctorSlots } from '@/app/actions';
import { Loader2, Calendar as CalendarIcon, Clock, CheckCircle2, Search, ArrowRight, User } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming this exists, typical for shadcn-ui

interface Department {
    id: string;
    name: string;
}

interface Doctor {
    id: string;
    name: string;
    departmentId: string;
    doctorProfile?: {
        department: { name: string };
        bio?: string;
        qualification?: string;
    };
}

interface BookingFormProps {
    departments: Department[];
    doctors: Doctor[];
    patientId: string;
}

export default function BookingForm({ departments, doctors, patientId }: BookingFormProps) {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    // Booking Data
    const [symptoms, setSymptoms] = useState('');
    const [suggestedDept, setSuggestedDept] = useState<Department | null>(null);
    const [selectedDeptId, setSelectedDeptId] = useState('');

    const [availableDoctors, setAvailableDoctors] = useState<Doctor[]>(doctors);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

    const [selectedDate, setSelectedDate] = useState<string>('');
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [selectedTime, setSelectedTime] = useState<string>('');

    // Step 1: Analyze Symptoms
    const handleSymptomAnalysis = async () => {
        if (!symptoms) return;
        setIsLoading(true);
        try {
            const result = await analyzeSymptoms(symptoms);
            if (result) {
                setSuggestedDept(result.department);
                setSelectedDeptId(result.department.id);
                // Filter doctors based on suggestion
                const filtered = doctors.filter(d => d.departmentId === result.department.id);
                setAvailableDoctors(filtered);
            } else {
                setSuggestedDept(null);
                // Reset filters if no match
                setAvailableDoctors(doctors);
            }
            setStep(2);
        } catch (error) {
            console.error("Analysis failed", error);
            // Fallback to manual selection
            setStep(2);
        } finally {
            setIsLoading(false);
        }
    };

    // Step 2: Select Doctor (Handled by UI state)

    // Step 3: Fetch Slots
    const handleDateSelect = async (date: string) => {
        setSelectedDate(date);
        setSelectedTime('');
        if (!selectedDoctor) return;

        setIsLoading(true);
        try {
            const slots = await getDoctorSlots(selectedDoctor.id, date);
            setAvailableSlots(slots);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const confirmBooking = async () => {
        // Submit form programmatically or use hidden inputs in a real form
        // For now we wrap inputs in the final step or use specific action call
        // But the previous form used `action={bookAppointment}` directly.
        // To keep it simple, we can render hidden inputs in Step 4 and submit.
    };

    // Render Helpers
    const filteredDoctorsList = selectedDeptId
        ? availableDoctors.filter(d => d.departmentId === selectedDeptId)
        : availableDoctors;

    return (
        <div className="min-h-[400px]">
            {/* Steps Indicator */}
            <div className="flex items-center justify-between mb-8 px-2">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className="flex flex-col items-center gap-2 z-10">
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                            step >= s ? "bg-brand-cyan text-white" : "bg-muted text-muted-foreground"
                        )}>
                            {s}
                        </div>
                        <span className="text-xs text-muted-foreground hidden sm:block">
                            {s === 1 ? 'Describe' : s === 2 ? 'Doctor' : s === 3 ? 'Time' : 'Confirm'}
                        </span>
                    </div>
                ))}
            </div>

            <form action={bookAppointment} className="space-y-6">
                <input type="hidden" name="patientId" value={patientId} />
                {/* Hidden inputs to persist state across steps for final submission */}
                <input type="hidden" name="symptoms" value={symptoms} />
                <input type="hidden" name="doctorId" value={selectedDoctor?.id || ''} />
                <input type="hidden" name="date" value={selectedDate} />
                <input type="hidden" name="time" value={selectedTime} />

                {/* Step 1: Symptoms */}
                {step === 1 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                        <div className="text-center space-y-2">
                            <h3 className="text-lg font-semibold">How can we help you today?</h3>
                            <p className="text-sm text-muted-foreground">Describe your symptoms or reason for visit.</p>
                        </div>
                        <textarea
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            className="w-full min-h-[120px] p-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan resize-none"
                            placeholder="e.g., I have a severe headache and dizziness..."
                            autoFocus
                        />
                        <button
                            type="button"
                            onClick={handleSymptomAnalysis}
                            disabled={!symptoms || isLoading}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors disabled:opacity-50"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <Search size={18} />}
                            Find the Right Doctor
                        </button>
                        <div className="text-center">
                            <button type="button" onClick={() => setStep(2)} className="text-sm text-muted-foreground hover:underline">
                                Skip to Manual Selection
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Select Doctor */}
                {step === 2 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                        {suggestedDept && (
                            <div className="p-4 bg-brand-cyan/10 rounded-lg flex items-center gap-3">
                                <CheckCircle2 className="text-brand-cyan" size={20} />
                                <div>
                                    <p className="text-sm font-medium text-brand-cyan">Based on your symptoms, we recommend:</p>
                                    <p className="font-bold">{suggestedDept.name}</p>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 overflow-x-auto pb-2">
                            <button
                                type="button"
                                onClick={() => setSelectedDeptId('')}
                                className={cn(
                                    "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
                                    !selectedDeptId ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-accent border-border"
                                )}
                            >
                                All Departments
                            </button>
                            {departments.map(d => (
                                <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => setSelectedDeptId(d.id)}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
                                        selectedDeptId === d.id ? "bg-brand-cyan text-white border-brand-cyan" : "bg-card hover:bg-accent border-border"
                                    )}
                                >
                                    {d.name}
                                </button>
                            ))}
                        </div>

                        <div className="grid gap-3 max-h-[400px] overflow-y-auto">
                            {filteredDoctorsList.map(doc => (
                                <div
                                    key={doc.id}
                                    onClick={() => { setSelectedDoctor(doc); setStep(3); }}
                                    className="p-4 rounded-xl border border-border bg-card hover:border-brand-cyan hover:shadow-md cursor-pointer transition-all flex items-center gap-4"
                                >
                                    <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                                        <User className="text-muted-foreground" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold">{doc.name}</h4>
                                        <p className="text-sm text-muted-foreground">{departments.find(d => d.id === doc.departmentId)?.name || 'Specialist'}</p>
                                    </div>
                                    <ArrowRight className="text-muted-foreground" size={16} />
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={() => setStep(1)} className="w-full py-2 text-muted-foreground hover:underline">Back</button>
                    </div>
                )}

                {/* Step 3: Date & Time */}
                {step === 3 && selectedDoctor && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <div className="flex items-center gap-3 pb-4 border-b border-border">
                            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                                <User className="text-muted-foreground" />
                            </div>
                            <div>
                                <h4 className="font-semibold">{selectedDoctor.name}</h4>
                                <p className="text-sm text-muted-foreground">Select a time for your visit</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Date</label>
                            <input
                                type="date"
                                className="w-full p-3 rounded-lg border border-input bg-background"
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => handleDateSelect(e.target.value)}
                                required
                            />
                        </div>

                        {selectedDate && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Available Slots</label>
                                {isLoading ? (
                                    <div className="flex items-center gap-2 text-muted-foreground py-4">
                                        <Loader2 className="animate-spin" size={16} /> Loading availability...
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                        {availableSlots.length > 0 ? availableSlots.map(slotStr => {
                                            const date = new Date(slotStr);
                                            // Ensure HH:mm format for server consistency
                                            const timeStr = [
                                                date.getHours().toString().padStart(2, '0'),
                                                date.getMinutes().toString().padStart(2, '0')
                                            ].join(':');
                                            const displayStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }); // 2:30 PM
                                            return (
                                                <button
                                                    key={slotStr}
                                                    type="button"
                                                    onClick={() => { setSelectedTime(timeStr); setStep(4); }}
                                                    className={cn(
                                                        "px-2 py-2 rounded-lg text-sm border font-medium transition-colors hover:bg-brand-cyan/10 hover:border-brand-cyan hover:text-brand-cyan",
                                                        selectedTime === timeStr ? "bg-brand-cyan text-white border-brand-cyan hover:bg-brand-cyan hover:text-white" : "bg-card border-border"
                                                    )}
                                                >
                                                    {displayStr}
                                                </button>
                                            )
                                        }) : (
                                            <div className="col-span-4 text-center text-sm text-muted-foreground py-4 bg-accent/50 rounded-lg">
                                                No slots available for this date.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        <button type="button" onClick={() => setStep(2)} className="w-full py-2 text-muted-foreground hover:underline">Back</button>
                    </div>
                )}

                {/* Step 4: Confirm */}
                {step === 4 && selectedDoctor && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
                            <h3 className="font-semibold text-lg text-center border-b border-border pb-4">Confirm Appointment</h3>

                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Doctor</span>
                                    <span className="font-medium">{selectedDoctor.name}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Date</span>
                                    <span className="font-medium">{new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Time</span>
                                    <span className="font-medium">{selectedTime}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Reason</span>
                                    <span className="font-medium max-w-[200px] truncate text-right">{symptoms}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-brand-green text-white rounded-xl font-bold text-lg hover:bg-brand-green/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            Confirm Booking
                        </button>
                        <button type="button" onClick={() => setStep(3)} className="w-full py-2 text-muted-foreground hover:underline">Back</button>
                    </div>
                )}
            </form>
        </div>
    );
}
