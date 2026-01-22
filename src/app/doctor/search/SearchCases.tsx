'use client';

import React, { useState } from 'react';
import { Search, Calendar, User, FileText, Pill, StickyNote } from 'lucide-react';
import { format } from 'date-fns';

interface SearchResult {
    id: string;
    diagnosis: string | null;
    prescription: string | null;
    details: string | null;
    createdAt: Date;
    appointment: {
        startTime: Date;
        patient: {
            user: {
                name: string;
                email: string;
            };
        } | null;
    };
}

export default function SearchCases({ doctorId }: { doctorId: string }) {
    const [keyword, setKeyword] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!keyword.trim()) return;

        setIsSearching(true);
        setHasSearched(true);

        try {
            const response = await fetch('/api/doctor/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ doctorId, keyword })
            });

            const data = await response.json();
            setResults(data.results || []);
        } catch (error) {
            console.error('Search error:', error);
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Search Form */}
            <form onSubmit={handleSearch} className="flex gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="Search by diagnosis, prescription, or notes..."
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isSearching || !keyword.trim()}
                    className="px-6 py-3 bg-brand-cyan text-white rounded-lg font-medium hover:bg-brand-cyan/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSearching ? 'Searching...' : 'Search'}
                </button>
            </form>

            {/* Results */}
            <div className="space-y-4">
                {hasSearched && (
                    <div className="text-sm text-muted-foreground">
                        Found {results.length} result{results.length !== 1 ? 's' : ''}
                    </div>
                )}

                {results.length === 0 && hasSearched && !isSearching && (
                    <div className="text-center py-12 text-muted-foreground">
                        <FileText size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No cases found matching "{keyword}"</p>
                    </div>
                )}

                {results.map((result) => (
                    <div
                        key={result.id}
                        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
                    >
                        {/* Patient & Date Info */}
                        <div className="flex items-start justify-between mb-4 pb-4 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                                    {result.appointment.patient?.user.name.charAt(0) || 'P'}
                                </div>
                                <div>
                                    <p className="font-semibold">{result.appointment.patient?.user.name || 'Patient'}</p>
                                    <p className="text-sm text-muted-foreground">{result.appointment.patient?.user.email || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar size={16} />
                                <span>{format(new Date(result.appointment.startTime), 'MMM dd, yyyy')}</span>
                            </div>
                        </div>

                        {/* Diagnosis */}
                        {result.diagnosis && (
                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <FileText size={16} className="text-brand-cyan" />
                                    <h4 className="font-semibold text-sm">Diagnosis</h4>
                                </div>
                                <p className="text-sm pl-6">{result.diagnosis}</p>
                            </div>
                        )}

                        {/* Prescription */}
                        {result.prescription && (
                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Pill size={16} className="text-brand-green" />
                                    <h4 className="font-semibold text-sm">Prescription</h4>
                                </div>
                                <pre className="text-sm pl-6 whitespace-pre-wrap font-mono bg-muted/50 p-3 rounded-lg">
                                    {result.prescription}
                                </pre>
                            </div>
                        )}

                        {/* Internal Notes */}
                        {result.details && (
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <StickyNote size={16} className="text-yellow-500" />
                                    <h4 className="font-semibold text-sm">Internal Notes</h4>
                                </div>
                                <p className="text-sm pl-6 text-muted-foreground">{result.details}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
