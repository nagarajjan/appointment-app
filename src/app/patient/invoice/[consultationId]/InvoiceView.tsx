'use client';

import React from 'react';
import { Download, ArrowLeft, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { generateInvoicePDF } from '@/lib/generateInvoicePDF';
import { cn } from '@/lib/utils';

interface InvoiceViewProps {
    consultation: any;
    hospitalConfig: any;
}

export default function InvoiceView({ consultation, hospitalConfig }: InvoiceViewProps) {
    const handleDownloadPDF = () => {
        generateInvoicePDF({
            invoiceNumber: consultation.id.slice(0, 8).toUpperCase(),
            date: format(new Date(consultation.createdAt), 'MMM dd, yyyy'),
            hospitalName: hospitalConfig?.name || 'Medical Center',
            hospitalAddress: hospitalConfig?.address,
            hospitalPhone: hospitalConfig?.phone,
            hospitalEmail: hospitalConfig?.email,
            patientName: consultation.appointment.patient?.user.name || 'N/A',
            patientEmail: consultation.appointment.patient?.user.email || 'N/A',
            doctorName: consultation.appointment.doctor.user.name,
            departmentName: consultation.appointment.doctor.department.name,
            diagnosis: consultation.diagnosis || 'N/A',
            prescription: consultation.prescription || 'N/A',
            billingAmount: consultation.billingAmount,
            currency: hospitalConfig?.currency
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <Link
                    href="/patient/history"
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to History
                </Link>
                <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-white rounded-lg hover:bg-brand-cyan/90 transition-colors"
                >
                    <Download size={18} />
                    Download PDF
                </button>
            </div>

            {/* Invoice Display */}
            <div className="bg-white rounded-xl border border-border shadow-lg p-8 md:p-12 max-w-4xl mx-auto">
                {/* Hospital Header */}
                <div className="text-center border-b border-gray-200 pb-6 mb-6">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Building2 size={32} className="text-brand-cyan" />
                        <h1 className="text-3xl font-bold text-gray-900">
                            {hospitalConfig?.name || 'Medical Center'}
                        </h1>
                    </div>
                    {hospitalConfig?.address && (
                        <p className="text-sm text-gray-600">{hospitalConfig.address}</p>
                    )}
                    {(hospitalConfig?.phone || hospitalConfig?.email) && (
                        <p className="text-sm text-gray-600 mt-1">
                            {[hospitalConfig?.phone, hospitalConfig?.email].filter(Boolean).join(' | ')}
                        </p>
                    )}
                </div>

                {/* Invoice Title */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">MEDICAL INVOICE</h2>
                    <div className="flex justify-center gap-8 text-sm text-gray-600">
                        <div>
                            <span className="font-semibold">Invoice #:</span>{' '}
                            {consultation.invoice?.id?.slice(0, 8).toUpperCase() || consultation.id.slice(0, 8).toUpperCase()}
                        </div>
                        <div>
                            <span className="font-semibold">Date:</span>{' '}
                            {format(new Date(consultation.createdAt), 'MMM dd, yyyy')}
                        </div>
                        {consultation.invoice && (
                            <div className="flex items-center gap-1">
                                <span className="font-semibold">Status:</span>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                                    consultation.invoice.status === 'PAID' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                                )}>
                                    {consultation.invoice.status}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Patient Information */}
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 border-b border-gray-200 pb-2">
                        Patient Information
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="font-semibold text-gray-700">Name:</span>{' '}
                            <span className="text-gray-900">{consultation.appointment.patient?.user.name || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="font-semibold text-gray-700">Email:</span>{' '}
                            <span className="text-gray-900">{consultation.appointment.patient?.user.email || 'N/A'}</span>
                        </div>
                    </div>
                </div>

                {/* Consultation Details */}
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 border-b border-gray-200 pb-2">
                        Consultation Details
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                            <span className="font-semibold text-gray-700">Doctor:</span>{' '}
                            <span className="text-gray-900">{consultation.appointment.doctor.user.name}</span>
                        </div>
                        <div>
                            <span className="font-semibold text-gray-700">Department:</span>{' '}
                            <span className="text-gray-900">{consultation.appointment.doctor.department.name}</span>
                        </div>
                        <div>
                            <span className="font-semibold text-gray-700">Appointment Date:</span>{' '}
                            <span className="text-gray-900">
                                {format(new Date(consultation.appointment.startTime), 'MMM dd, yyyy h:mm a')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Diagnosis */}
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 border-b border-gray-200 pb-2">
                        Diagnosis
                    </h3>
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">
                        {consultation.diagnosis || 'N/A'}
                    </p>
                </div>

                {/* Prescription */}
                <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 border-b border-gray-200 pb-2">
                        Prescription
                    </h3>
                    <div className="text-sm text-gray-900 whitespace-pre-wrap font-mono bg-gray-50 p-4 rounded-lg">
                        {consultation.prescription || 'N/A'}
                    </div>
                </div>

                {/* Billing */}
                <div className="border-t-2 border-gray-300 pt-4">
                    <div className="flex justify-between items-center">
                        <span className="text-xl font-bold text-gray-900">Total Amount:</span>
                        <span className="text-2xl font-bold text-brand-cyan">
                            {hospitalConfig?.currency || '$'}{consultation.billingAmount.toFixed(2)}
                        </span>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                    <p className="text-sm text-gray-600 italic">
                        Thank you for choosing our services. Get well soon!
                    </p>
                </div>
            </div>
        </div>
    );
}
