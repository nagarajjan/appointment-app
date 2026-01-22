'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Search } from 'lucide-react';

interface HistoryItem {
    id: string;
    startTime: string;
    status: string;
    consultation?: {
        diagnosis?: string;
        details?: string;
    } | null;
}

export default function PatientHistoryList({ history }: { history: HistoryItem[] }) {
    const [search, setSearch] = useState('');

    const filteredHistory = history.filter(item => {
        if (!search) return true;
        const term = search.toLowerCase();
        return (
            item.consultation?.diagnosis?.toLowerCase().includes(term) ||
            item.consultation?.details?.toLowerCase().includes(term) ||
            item.consultation?.diagnosis?.toLowerCase().includes(term) ||
            item.consultation?.details?.toLowerCase().includes(term) ||
            format(new Date(item.startTime), 'PPP').toLowerCase().includes(term)
        );
    });

    return (
        <div className="flex flex-col h-full bg-card">
            <div className="p-3 border-b border-border">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search history..."
                        className="w-full pl-9 pr-4 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-y-auto p-4 space-y-4 flex-1">
                {filteredHistory.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No matching history found.</p>
                ) : (
                    filteredHistory.map(hist => (
                        <div key={hist.id} className="p-3 rounded-lg border border-border bg-background text-sm hover:bg-accent/50 transition-colors">
                            <div className="flex justify-between mb-1">
                                <span className="font-medium" suppressHydrationWarning>{format(new Date(hist.startTime), 'MMM d, yyyy')}</span>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${hist.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                    }`}>{hist.status}</span>
                            </div>
                            <p className="font-medium text-foreground mt-1">
                                {hist.consultation?.diagnosis || 'No diagnosis'}
                            </p>
                            {hist.consultation?.details && (
                                <p className="text-muted-foreground line-clamp-2 text-xs mt-1">
                                    {hist.consultation.details}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
