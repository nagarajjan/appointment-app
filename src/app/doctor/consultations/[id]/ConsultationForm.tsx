'use client';

import { useState } from 'react';
import { cancelAppointment, completeConsultation, approveAppointment, rejectAppointment } from '@/app/actions';
import { Loader2, XCircle, CheckCircle, Save, Stethoscope, AlertTriangle, PlayCircle, Ban, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import MultiFileAnalysis from '@/components/consultation/MultiFileAnalysis';

export default function ConsultationForm({ appointment, currency = '$' }: { appointment: any, currency?: string }) {
    const [isLoading, setIsLoading] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [status, setStatus] = useState(appointment.status);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');

    const handleAIComplete = (result: string) => {
        // Option to automatically append or just show. 
        // For convenience, let's append it to diagnosis if it's empty, or offer to append.
        if (!diagnosis) {
            setDiagnosis(result);
        } else {
            // Just let the user see it in the component
        }
    };

    async function handleCancel(formData: FormData) {
        setIsLoading(true);
        try {
            const reason = formData.get('reason') as string;
            await cancelAppointment(appointment.id, reason);
            setStatus('CANCELLED');
            setIsCancelling(false);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    if (status === 'CANCELLED') {
        return (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8">
                <XCircle size={48} className="mb-4 text-red-500" />
                <h3 className="text-xl font-semibold text-foreground">Appointment Cancelled</h3>
                <p>Reason: {appointment.cancellationReason || 'No reason provided'}</p>
            </div>
        );
    }

    if (status === 'COMPLETED') {
        return (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                <CheckCircle size={48} className="mb-4 text-brand-green" />
                <h3 className="text-xl font-semibold text-foreground">Consultation Completed</h3>
                <p className="mb-6">Records have been saved successfully.</p>

                <div className="flex gap-3">
                    <a
                        href={`/patient/invoice/${appointment.consultation?.id || appointment.id}`}
                        target="_blank"
                        className="px-4 py-2 bg-brand-cyan/10 text-brand-cyan hover:bg-brand-cyan/20 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <Save size={18} />
                        View/Print Invoice
                    </a>
                </div>
            </div>
        );
    }

    if (status === 'PENDING') {
        return (
            <div className="space-y-6">
                <div className="p-4 border border-yellow-500/20 bg-yellow-500/5 rounded-lg">
                    <h3 className="text-lg font-semibold text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
                        <AlertTriangle size={20} /> Pending Approval
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        This appointment is pending your approval. You must approve it before starting the consultation.
                    </p>
                </div>

                <div className="flex flex-col gap-4">
                    {!showRejectInput ? (
                        <div className="flex gap-4">
                            <button
                                onClick={async () => {
                                    setActionLoading(true);
                                    await approveAppointment(appointment.id);
                                    setStatus('CONFIRMED');
                                    setActionLoading(false);
                                }}
                                disabled={actionLoading}
                                className="flex-1 py-4 bg-brand-green/10 hover:bg-brand-green/20 text-brand-green rounded-xl border border-brand-green/20 flex flex-col items-center justify-center gap-2 transition-all"
                            >
                                {actionLoading ? <Loader2 className="animate-spin" /> : <CheckCircle size={24} />}
                                <span className="font-semibold">Approve Appointment</span>
                            </button>

                            <button
                                onClick={() => setShowRejectInput(true)}
                                disabled={actionLoading}
                                className="flex-1 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl border border-red-500/20 flex flex-col items-center justify-center gap-2 transition-all"
                            >
                                <Ban size={24} />
                                <span className="font-semibold">Reject Appointment</span>
                            </button>
                        </div>
                    ) : (
                        <div className="border border-red-200 bg-red-50 rounded-lg p-4 animate-in fade-in">
                            <h4 className="font-medium text-red-900 mb-2">Rejection Reason</h4>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="Why are you rejecting this appointment?"
                                className="w-full p-2 text-sm border border-red-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[80px] mb-3"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setShowRejectInput(false)}
                                    className="px-3 py-1.5 text-sm text-red-700 hover:bg-red-100 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={async () => {
                                        if (!rejectReason) return;
                                        setActionLoading(true);
                                        await rejectAppointment(appointment.id, rejectReason);
                                        setStatus('REJECTED');
                                        setActionLoading(false);
                                    }}
                                    disabled={actionLoading || !rejectReason}
                                    className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                                >
                                    {actionLoading ? 'Rejecting...' : 'Confirm Reject'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }


    if (isCancelling) {
        return (
            <div className="p-4 border border-red-200 bg-red-50 rounded-lg animate-in fade-in zoom-in-95">
                <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                    <AlertTriangle size={18} /> Cancel Appointment
                </h4>
                <p className="text-sm text-red-600 mb-4">Are you sure? This action cannot be undone.</p>
                <form action={handleCancel} className="space-y-4">
                    <textarea
                        name="reason"
                        className="w-full p-2 text-sm border border-red-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                        placeholder="Reason for cancellation..."
                        required
                    />
                    <div className="flex gap-2 justify-end">
                        <button
                            type="button"
                            onClick={() => setIsCancelling(false)}
                            className="px-3 py-1.5 text-sm text-red-700 hover:bg-red-100 rounded-md"
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-3 py-1.5 text-sm bg-red-600 text-white hover:bg-red-700 rounded-md flex items-center gap-2"
                        >
                            {isLoading && <Loader2 size={14} className="animate-spin" />}
                            Confirm Cancel
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <form action={completeConsultation} className="space-y-6">
            <input type="hidden" name="appointmentId" value={appointment.id} />
            <input type="hidden" name="symptoms" value={appointment.symptoms || ''} />

            {/* Status Banner */}
            <div className={cn(
                "p-3 rounded-lg border text-sm font-medium flex items-center gap-2",
                status === 'CONFIRMED' ? "bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20" : "bg-muted text-muted-foreground"
            )}>
                <CheckCircle size={16} />
                Status: {status}
            </div>

            {/* AI Multi-file Analysis Section */}
            <MultiFileAnalysis onAnalysisComplete={handleAIComplete} />

            <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                    <Stethoscope size={16} className="text-brand-cyan" />
                    Diagnosis
                </label>
                <textarea
                    name="diagnosis"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="w-full min-h-[120px] p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                    placeholder="Enter final diagnosis..."
                    required
                />
                {diagnosis.includes('Summary of Multi-file Analysis:') && (
                    <p className="text-[10px] text-brand-cyan mt-1 flex items-center gap-1">
                        <Sparkles size={12} />
                        AI Analysis incorporated into diagnosis
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Prescription / Medication</label>
                <div className="p-3 rounded-lg border border-input bg-card/50">
                    <textarea
                        name="prescription"
                        className="w-full min-h-[100px] bg-transparent border-none focus:outline-none resize-none font-mono text-sm"
                        placeholder="- Medicine Name (Dosage)&#10;- Medicine Name (Dosage)"
                        required
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Internal Notes</label>
                <textarea
                    name="notes"
                    className="w-full min-h-[80px] p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                    placeholder="Private notes (not visible to patient)..."
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Consultation Charges ({currency})</label>
                <input
                    type="number"
                    name="billingAmount"
                    step="0.01"
                    min="0"
                    className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                    placeholder={`Enter amount (e.g., ${currency === '$' ? '150.00' : '100'})`}
                    required
                />
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-border mt-8">
                <button
                    type="button"
                    onClick={() => setIsCancelling(true)}
                    className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                    Cancel Appointment
                </button>

                <button
                    type="submit"
                    className="px-6 py-2 bg-brand-cyan text-white rounded-lg font-medium hover:bg-brand-cyan/90 transition-colors flex items-center gap-2 shadow-sm"
                >
                    <Save size={18} />
                    Complete Consultation & Save
                </button>
            </div>
        </form>
    );
}
