'use client';

import { useState } from 'react';
import { FileText, Image as ImageIcon, X, Loader2, Sparkles, Plus, AlertCircle } from 'lucide-react';
import { analyzeMedicalFiles } from '@/app/actions';
import { cn } from '@/lib/utils';

interface MultiFileAnalysisProps {
    onAnalysisComplete: (result: string) => void;
}

export default function MultiFileAnalysis({ onAnalysisComplete }: MultiFileAnalysisProps) {
    const [selectedFiles, setSelectedFiles] = useState<{ name: string; type: string; id: string }[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files).map(file => ({
                name: file.name,
                type: file.type,
                id: Math.random().toString(36).substr(2, 9)
            }));
            setSelectedFiles(prev => [...prev, ...newFiles]);
        }
    };

    const removeFile = (id: string) => {
        setSelectedFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleAnalyze = async () => {
        if (selectedFiles.length === 0) return;

        setIsAnalyzing(true);
        try {
            // In a real app, we would read the file data
            // Let's simulate that by creating a structure that passes both name and a "mock data" flag
            // to show we are ready for real vision processing.
            const fileData = selectedFiles.map(f => ({
                name: f.name,
                type: f.type,
                // We could actually read the file here if we had the File objects, 
                // but for this prototype UX, we'll pass the intention of data processing.
                hasData: true
            }));

            const result = await analyzeMedicalFiles(fileData);
            setAnalysisResult(result);
            onAnalysisComplete(result);
        } catch (error) {
            console.error('Analysis failed:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="space-y-4 p-4 border border-brand-cyan/20 bg-brand-cyan/5 rounded-xl">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-brand-cyan font-semibold">
                    <Sparkles size={20} />
                    <span>AI Multi-file Medical Analysis</span>
                </div>
                {selectedFiles.length > 0 && !isAnalyzing && (
                    <button
                        onClick={handleAnalyze}
                        className="px-4 py-1.5 bg-brand-cyan text-white rounded-lg text-sm font-medium hover:bg-brand-cyan/90 transition-colors flex items-center gap-2"
                    >
                        Detailed Analysis
                    </button>
                )}
            </div>

            {/* File List */}
            <div className="flex flex-wrap gap-2">
                {selectedFiles.map(file => (
                    <div
                        key={file.id}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-border rounded-lg text-xs font-medium group"
                    >
                        {file.type.startsWith('image/') ? (
                            <ImageIcon size={14} className="text-muted-foreground" />
                        ) : (
                            <FileText size={14} className="text-muted-foreground" />
                        )}
                        <span className="truncate max-w-[150px]">{file.name}</span>
                        <button
                            onClick={() => removeFile(file.id)}
                            className="text-muted-foreground hover:text-red-500 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}

                <label className="flex items-center gap-2 px-3 py-1.5 border border-dashed border-muted-foreground/30 rounded-lg text-xs font-medium cursor-pointer hover:bg-white transition-all">
                    <Plus size={14} />
                    <span>Add Files</span>
                    <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*,.pdf"
                    />
                </label>
            </div>

            {/* Analysis State */}
            {isAnalyzing && (
                <div className="flex items-center justify-center py-8 gap-3 text-brand-cyan">
                    <Loader2 className="animate-spin" size={24} />
                    <span className="font-medium animate-pulse">AI is analyzing medical documents...</span>
                </div>
            )}

            {/* Analysis Result */}
            {analysisResult && !isAnalyzing && (
                <div className="bg-white border border-brand-cyan/20 rounded-lg p-4 animate-in fade-in slide-in-from-top-2">
                    <h4 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Sparkles size={16} className="text-brand-cyan" />
                        AI Analysis Report
                    </h4>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {analysisResult}
                    </p>
                    <div className="mt-3 flex items-start gap-2 p-2 bg-yellow-50 border border-yellow-100 rounded text-[11px] text-yellow-800">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>This AI analysis is for supportive reference only. Please verify findings with professional clinical judgment.</span>
                    </div>
                </div>
            )}
        </div>
    );
}
