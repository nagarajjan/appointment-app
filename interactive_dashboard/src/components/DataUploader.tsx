import React, { useCallback, useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Image as ImageIcon } from 'lucide-react';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'framer-motion';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';

// Configure PDF worker to use local file from public folder
// This avoids cross-origin issues and CDN failures
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

interface DataUploaderProps {
    onDataLoaded: (datasets: Record<string, any[]>) => void;
}

export default function DataUploader({ onDataLoaded }: DataUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState<Record<string, { status: 'loading' | 'success' | 'error', message?: string, data?: any[] }>>({});

    // Effect to call onDataLoaded when all files are processed
    useEffect(() => {
        const fileEntries = Object.entries(files);
        if (fileEntries.length === 0) return;

        const allDone = fileEntries.every(([_, info]) => info.status !== 'loading');
        if (allDone) {
            const datasets: Record<string, any[]> = {};
            fileEntries.forEach(([name, info]) => {
                if (info.status === 'success' && info.data) {
                    datasets[name] = info.data;
                }
            });

            if (Object.keys(datasets).length > 0) {
                console.log('Loading datasets:', Object.keys(datasets));
                onDataLoaded(datasets);
            }
        }
    }, [files, onDataLoaded]);

    const processFiles = (fileList: FileList | File[]) => {
        Array.from(fileList).forEach(async (file) => {
            setFiles(prev => ({
                ...prev,
                [file.name]: { status: 'loading' }
            }));

            try {
                let parsedData: any[] = [];
                const metadata = {
                    size: file.size,
                    lastModified: file.lastModified,
                    type: file.type
                };

                // 1. Excel / CSV Processing
                if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv')) {
                    const data = await file.arrayBuffer();
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const rows = XLSX.utils.sheet_to_json(sheet);
                    parsedData = rows.map((row: any) => ({ ...row, _metadata: metadata }));
                }
                // 2. PDF Processing
                else if (file.type === 'application/pdf') {
                    const arrayBuffer = await file.arrayBuffer();
                    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                    const pdf = await loadingTask.promise;
                    const meta = await pdf.getMetadata().catch(() => ({ info: {} })); // Handle potentially missing metadata

                    let fullText = "";
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map((item: any) => item.str).join(' ');
                        fullText += `[Page ${i}] ${pageText}\n`;
                    }

                    parsedData = [{
                        type: 'document',
                        format: 'pdf',
                        content: fullText,
                        pages: pdf.numPages,
                        meta: { ...metadata, ...meta.info }
                    }];
                }
                // 3. Word (.docx) Processing
                else if (file.name.endsWith('.docx')) {
                    const arrayBuffer = await file.arrayBuffer();
                    const result = await mammoth.extractRawText({ arrayBuffer });
                    parsedData = [{
                        type: 'document',
                        format: 'docx',
                        content: result.value,
                        meta: metadata
                    }];
                }
                // 4. Image Processing (OCR)
                else if (file.type.startsWith('image/')) {
                    // Small delay to let UI show loading state before heavy OCR
                    const { data: { text } } = await Tesseract.recognize(file, 'eng');
                    parsedData = [{
                        type: 'image',
                        format: file.type,
                        content: text,
                        meta: metadata
                    }];
                }
                else {
                    throw new Error("Unsupported file format");
                }

                setFiles(prev => ({
                    ...prev,
                    [file.name]: { status: 'success' as const, data: parsedData }
                }));

            } catch (err: any) {
                console.error("File processing error:", err);
                let errorMessage = "Unknown error";
                if (err instanceof Error) errorMessage = err.message;
                else if (typeof err === 'string') errorMessage = err;

                setFiles(prev => ({
                    ...prev,
                    [file.name]: { status: 'error', message: errorMessage }
                }));
            }
        });
    };

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files);
    }, [files]);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) processFiles(e.target.files);
    };

    return (
        <div className="space-y-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`relative glass p-8 rounded-3xl border-2 border-dashed transition-all ${isDragging ? 'border-cyan-400 bg-cyan-400/5' : 'border-white/10 hover:border-white/20'
                    }`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
            >
                <input
                    type="file"
                    id="fileInput"
                    className="hidden"
                    accept=".xlsx,.xls,.csv,.pdf,.docx,.png,.jpg,.jpeg"
                    multiple
                    onChange={onFileChange}
                />

                <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="text-cyan-400" size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Multi-Ledger Ingestion</h3>
                    <p className="text-slate-400 text-sm mt-2 max-w-xs">
                        Upload Excel, PDF, Word, or Images for cross-modal intelligence.
                    </p>
                    <label
                        htmlFor="fileInput"
                        className="mt-6 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 rounded-xl text-sm font-bold text-white cursor-pointer hover:shadow-lg hover:shadow-cyan-500/20 transition-all active:scale-95"
                    >
                        Select Files
                    </label>
                </div>
            </motion.div>

            {/* File List / Manifest */}
            <AnimatePresence>
                {Object.keys(files).length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="glass rounded-2xl overflow-hidden border-white/5"
                    >
                        <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Ingested Manifest</span>
                            <button onClick={() => setFiles({})} className="text-[10px] text-rose-400 hover:underline">Clear All</button>
                        </div>
                        <div className="divide-y divide-white/5 max-h-[300px] overflow-y-auto terminal-scroll">
                            {Object.entries(files).map(([name, info]) => (
                                <div key={name} className="p-4 flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <FileText className="text-indigo-400" size={16} />
                                        <span className="text-sm text-slate-200 truncate max-w-[200px]">{name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {info.status === 'loading' && <Loader2 className="text-cyan-400 animate-spin" size={16} />}
                                        {info.status === 'success' && <CheckCircle className="text-green-500" size={16} />}
                                        {info.status === 'error' && <AlertCircle className="text-rose-500" size={16} />}
                                        <span className={`text-[10px] font-bold uppercase ${info.status === 'loading' ? 'text-cyan-500' :
                                            info.status === 'success' ? 'text-green-500' : 'text-rose-500'
                                            }`}>
                                            {info.status === 'error' && info.message ? `Error: ${info.message}` : info.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
