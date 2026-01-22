import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    id: number;
    role: 'user' | 'agent';
    content: string;
}

interface AIAnalystProps {
    datasets: Record<string, any[]>;
}

// Helper to generate extractive summary
const generateSummary = (text: string, numSentences = 3): string => {
    // 1. Clean and split into sentences
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    if (sentences.length <= numSentences) return text;

    // 2. Tokenize and calculate word frequency
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const wordFreq: Record<string, number> = {};
    const stopWords = new Set(['the', 'and', 'in', 'to', 'of', 'a', 'is', 'that', 'for', 'it', 'with', 'as', 'on', 'at', 'by', 'this', 'are']);

    words.forEach(w => {
        if (!stopWords.has(w) && w.length > 2) {
            wordFreq[w] = (wordFreq[w] || 0) + 1;
        }
    });

    // 3. Score sentences
    const sentenceScores = sentences.map((sentence, index) => {
        const sentenceWords = sentence.toLowerCase().match(/\b\w+\b/g) || [];
        const score = sentenceWords.reduce((acc, w) => acc + (wordFreq[w] || 0), 0);
        // Normalize by length to avoid favoring just long sentences
        return { index, sentence: sentence.trim(), score: score / (sentenceWords.length || 1) };
    });

    // 4. Get top N sentences, sorted by original position to maintain flow
    const topSentences = sentenceScores
        .sort((a, b) => b.score - a.score)
        .slice(0, numSentences)
        .sort((a, b) => a.index - b.index)
        .map(s => s.sentence);

    return topSentences.join(' ');
};

// Helper to generate dynamic questions based on dataset content
const generateInteractiveSuggestions = (datasets: Record<string, any[]>): string[] => {
    const suggestions: Set<string> = new Set();
    const filenames = Object.keys(datasets);

    filenames.forEach(filename => {
        const data = datasets[filename];
        if (!data || data.length === 0) return;

        // Document Logic
        if (data[0].type === 'document') {
            const content = (data[0].content as string).toLowerCase();
            const meta = data[0].meta || {};

            if (content.includes('revenue') || content.includes('financial') || content.includes('budget')) {
                suggestions.add(`"Analyze financial highlights in ${filename}"`);
            }
            if (content.includes('risk') || content.includes('issue') || content.includes('challenge')) {
                suggestions.add(`"Summarize key risks in ${filename}"`);
            }
            if (content.includes('plan') || content.includes('roadmap') || content.includes('strategy')) {
                suggestions.add(`"Outline the strategic roadmap in ${filename}"`);
            }
            if (meta.Author) {
                suggestions.add(`"What other documents did ${meta.Author} write?"`);
            }
            // Fallback for generic docs
            suggestions.add(`"Summarize the main points of ${filename}"`);
        }

        // Detailed Data Logic
        else {
            const keys = Object.keys(data[0]);
            const numKeys = keys.filter(k => typeof data[0][k] === 'number');
            const catKeys = keys.filter(k => typeof data[0][k] === 'string');

            const deptKey = catKeys.find(k => k.toLowerCase().includes('dept') || k.toLowerCase().includes('category'));
            const dateKey = catKeys.find(k => k.toLowerCase().includes('date') || k.toLowerCase().includes('time'));
            const metricKey = numKeys.find(k => !k.toLowerCase().includes('id')); // Pick a metric that isn't an ID

            if (deptKey && metricKey) {
                suggestions.add(`"Compare ${metricKey} across ${deptKey}s"`);
                suggestions.add(`"Who is the top performing ${deptKey}?"`);
            }
            if (dateKey && metricKey) {
                suggestions.add(`"Show ${metricKey} trends over time"`);
            }
            if (numKeys.length > 1) {
                suggestions.add(`"Identify correlations between ${numKeys[0]} and ${numKeys[1]}"`);
            }
        }
    });

    // Validated Default Suggestions if extraction fails
    if (suggestions.size === 0) {
        return [
            `"Summarize all uploaded files"`,
            `"Identify common themes across documents"`,
            `"List key metrics found"`
        ];
    }

    return Array.from(suggestions).slice(0, 4); // Return top 4
};

export default function AIAnalyst({ datasets }: AIAnalystProps) {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, role: 'agent', content: 'Agent Intelligence active. Multi-file context detected. Ask me about specific files or global trends.' }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const filenames = Object.keys(datasets);
    const totalFiles = filenames.length;

    // Auto-generate initial insights when datasets change
    useEffect(() => {
        console.log('AIAnalyst datasets updated:', filenames, 'Total files:', totalFiles);

        if (totalFiles > 0 && messages.length === 1) {
            // Generate comprehensive initial analysis
            const totalRecords = Object.values(datasets).reduce((acc, curr) => acc + curr.length, 0);

            let initialInsight = `📊 **Automatic Intelligence Report**\n\n`;
            initialInsight += `I've analyzed ${totalFiles} file${totalFiles > 1 ? 's' : ''} containing ${totalRecords.toLocaleString()} total records. Here is the executive summary:\n\n`;

            filenames.forEach((filename, idx) => {
                const data = datasets[filename];
                if (!data || data.length === 0) return;

                // Handling for Unstructured Documents (PDF, Word, Images)
                if (data[0].type === 'document' || data[0].type === 'image') {
                    const doc = data[0];
                    const content = doc.content as string;
                    const wordCount = content.split(/\s+/).length;
                    const summary = generateSummary(content);
                    const meta = doc.meta || {};

                    initialInsight += `${idx + 1}. **${filename}**\n`;
                    initialInsight += `   • **Type**: ${doc.format.toUpperCase()} Document\n`;
                    initialInsight += `   • **Size**: ${(meta.size ? (meta.size / 1024).toFixed(1) + ' KB' : 'Unknown')}\n`;

                    if (meta.Title) initialInsight += `   • **Title**: ${meta.Title}\n`;
                    if (meta.Author) initialInsight += `   • **Author**: ${meta.Author}\n`;
                    if (meta.CreationDate) initialInsight += `   • **Created**: ${meta.CreationDate}\n`;
                    if (meta.lastModified) initialInsight += `   • **Modified**: ${new Date(meta.lastModified).toLocaleDateString()}\n`;

                    initialInsight += `   • **Content**: ${wordCount.toLocaleString()} words\n`;
                    initialInsight += `   • **Summary**: "${summary}"\n\n`;
                    return;
                }

                const keys = Object.keys(data[0]);
                initialInsight += `${idx + 1}. **${filename}**\n`;

                // 1. Identification of numeric vs categorical columns
                const numericKeys = keys.filter(k => typeof data[0][k] === 'number');
                const categoricalKeys = keys.filter(k => typeof data[0][k] === 'string');

                // 2. Perform Statistical Analysis on Top Numeric Metrics
                if (numericKeys.length > 0) {
                    const topMetrics = numericKeys.slice(0, 3); // Limit to first 3 to avoid clutter
                    topMetrics.forEach(key => {
                        const values = data.map(row => parseFloat(row[key]) || 0);
                        const sum = values.reduce((a, b) => a + b, 0);
                        const avg = sum / values.length;
                        const max = Math.max(...values);

                        // Heuristic: If sum is large, it's likely a total (Revenue). If small (e.g., < 100), might be a score or age.
                        if (key.toLowerCase().includes('id') || key.toLowerCase().includes('year')) return; // Skip IDs/Dates

                        if (sum > 1000) {
                            initialInsight += `   • **${key}**: Total ${sum.toLocaleString()}, Avg ${avg.toFixed(0)}\n`;
                        } else {
                            initialInsight += `   • **${key}**: Avg ${avg.toFixed(1)} (Max: ${max})\n`;
                        }
                    });
                }

                // 3. Categorical Insights (Top Departments, etc.)
                if (categoricalKeys.length > 0) {
                    const catKey = categoricalKeys.find(k => k.toLowerCase().includes('dept') || k.toLowerCase().includes('name') || k.toLowerCase().includes('category')) || categoricalKeys[0];
                    if (catKey && !catKey.toLowerCase().includes('date')) {
                        const counts: Record<string, number> = {};
                        data.forEach(row => {
                            const val = row[catKey] as string;
                            counts[val] = (counts[val] || 0) + 1;
                        });
                        const topCats = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
                        const topCatStr = topCats.map(([k, v]) => `${k} (${v})`).join(', ');
                        initialInsight += `   • **Top ${catKey}**: ${topCatStr}\n`;
                    }
                }

                initialInsight += `\n`;
            });

            const deepDives = generateInteractiveSuggestions(datasets);
            initialInsight += `**Suggested Deep Dives:**\n`;
            deepDives.forEach(suggestion => {
                initialInsight += `• *${suggestion}*\n`;
            });

            const insightMsg: Message = {
                id: Date.now(),
                role: 'agent',
                content: initialInsight
            };

            setMessages([
                { id: 1, role: 'agent', content: 'Agent Intelligence active. Multi-file context detected. Analyzing your data...' },
                insightMsg
            ]);
        }
    }, [datasets]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleQuery = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        const userMsg: Message = { id: Date.now(), role: 'user', content: query };
        setMessages(prev => [...prev, userMsg]);
        setQuery('');
        generateResponse(query);
    };

    const generateResponse = async (userQuery: string) => {
        setIsTyping(true);
        await new Promise(resolve => setTimeout(resolve, 1500));

        let response = "";
        const lowerQuery = userQuery.toLowerCase();

        if (totalFiles === 0) {
            response = "I need data to perform analysis. Please ingest one or more files first.";
        } else {
            // 1. Identify if a specific file is mentioned OR if there is only one file (Implicit Context)
            let mentionedFile = filenames.find(name => lowerQuery.includes(name.toLowerCase().split('.')[0]));
            if (!mentionedFile && totalFiles === 1) {
                mentionedFile = filenames[0]; // Auto-select the only file
            }

            const activeData = mentionedFile ? datasets[mentionedFile] : null;

            if (mentionedFile && activeData) {
                const keys = Object.keys(activeData[0]);

                // Specific file logic
                if (lowerQuery.includes('summary') || lowerQuery.includes('describe')) {
                    response = `Analysis of "${mentionedFile}":\n- Total Records: ${activeData.length}\n- Columns: ${keys.join(', ')}\n- Key Insight: This dataset covers ${activeData.length} instances of observation.`;
                }
                else if ((lowerQuery.includes('rev') || lowerQuery.includes('revenue')) && (lowerQuery.includes('dept') || lowerQuery.includes('department'))) {
                    const deptKey = keys.find(k => k.toLowerCase().includes('dept') || k.toLowerCase().includes('department'));
                    const revKey = keys.find(k => k.toLowerCase().includes('rev') || k.toLowerCase().includes('revenue') || k.toLowerCase().includes('amount'));
                    if (deptKey && revKey) {
                        const totals: Record<string, number> = {};
                        activeData.forEach(row => {
                            const dept = row[deptKey] || 'Unknown';
                            const rev = parseFloat(row[revKey]) || 0;
                            totals[dept] = (totals[dept] || 0) + rev;
                        });
                        const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
                        response = `Quantitative Report for "${mentionedFile}":\n\n`;
                        sorted.forEach(([dept, val]) => {
                            response += `• **${dept}**: ${val.toLocaleString()}\n`;
                        });
                        response += `\n**Top Performer**: ${sorted[0][0]} (${sorted[0][1].toLocaleString()})`;
                    } else {
                        response = `For "${mentionedFile}", I couldn't find clear 'Department' or 'Revenue' columns. Available columns: ${keys.join(', ')}.`;
                    }
                }
                else {
                    // Fallback to simple semantic search in the document content
                    const content = (activeData[0].content as string).replace(/\n/g, ' ');

                    // 1. Precise Definition Search First
                    // Looks for patterns like: "For the purpose of this paper, the term 'digital asset' refers to..."
                    const definitionRegex = /For the purpose of this paper, the term ['"]?([^'"]+)['"]? refers to ([^.]+\.)/i;
                    const preciseMatch = content.match(definitionRegex);

                    // If a precise definition exists and query matches the term, return it immediately
                    if (preciseMatch && lowerQuery.includes(preciseMatch[1].toLowerCase())) {
                        response = `Based on "${mentionedFile}" (Precise Definition):\n\n• "${preciseMatch[0]}"\n\n(Extracted using formal definition matching)`;
                    } else {
                        const sentences = content.match(/[^.!?]+[.!?]+/g) || [];

                        // Simple keyword matching (TF-IDF lite) with Definition boosting
                        const queryTerms = lowerQuery.replace(/[?.,]/g, '').split(/\s+/).filter(w => w.length > 3);
                        const isDefinitionQuery = lowerQuery.includes('what is') || lowerQuery.includes('define') || lowerQuery.includes('meaning');

                        const scoredSentences = sentences.map(s => {
                            const sLower = s.toLowerCase();
                            let score = 0;
                            queryTerms.forEach(term => {
                                if (sLower.includes(term)) score += 1;
                            });

                            // Boost definition-like phrasing if query asks for it
                            if (isDefinitionQuery && score > 0) {
                                if (sLower.includes('refers to') || sLower.includes('defined as') || sLower.includes('means') || sLower.includes('is a type of')) {
                                    score += 3;
                                }
                            }
                            return { text: s, score };
                        });

                        const topMatches = scoredSentences
                            .filter(s => s.score > 0)
                            .sort((a, b) => b.score - a.score)
                            .slice(0, 3);

                        if (topMatches.length > 0) {
                            response = `Based on "${mentionedFile}":\n\n`;
                            topMatches.forEach(m => response += `• "...${m.text.trim()}"\n\n`);
                            response += `(Matches found for: ${queryTerms.join(', ')})`;
                        } else {
                            response = `I checked specifically in "${mentionedFile}" but couldn't find a direct answer to that using keyword matching. Could you rephrase?`;
                        }
                    }
                }
            }
            // 2. Global Cross-File Logic
            else if (lowerQuery.includes('all') || lowerQuery.includes('global') || lowerQuery.includes('everything')) {
                const totalRecords = Object.values(datasets).reduce((acc, curr) => acc + curr.length, 0);
                response = `Global Intelligence Report:\n- Total Files Ingested: ${totalFiles}\n- Aggregate Records: ${totalRecords}\n- Files: ${filenames.join(', ')}\n\nI can perform cross-referencing. For instance, I can compare metrics between files if they share similar columns.`;
            }
            // 3. General Search across all files
            else {
                let found = false;
                for (const [name, data] of Object.entries(datasets)) {
                    if (data.length === 0) continue; // Skip empty datasets

                    if (lowerQuery.includes('rev') || lowerQuery.includes('revenue')) {
                        const keys = Object.keys(data[0]);
                        const revKey = keys.find(k => k.toLowerCase().includes('rev') || k.toLowerCase().includes('revenue') || k.toLowerCase().includes('amount'));
                        if (revKey) {
                            const total = data.reduce((acc, row) => acc + (parseFloat(row[revKey]) || 0), 0);
                            response = `Found high-relevance data in "${name}". Total volume detected: ${total.toLocaleString()}. Would you like a per-department breakdown?`;
                            found = true;
                            break;
                        }
                    }
                }
                if (!found) {
                    response = `I've searched across ${totalFiles} files. I see context regarding ${filenames.join(', ')}. Could you specify a filename or a metric like "revenue"?`;
                }
            }
        }

        const agentMsg: Message = { id: Date.now() + 1, role: 'agent', content: response };
        setMessages(prev => [...prev, agentMsg]);
        setIsTyping(false);
    };

    return (
        <div className="glass rounded-3xl flex flex-col h-[500px] overflow-hidden border-indigo-500/20 shadow-2xl shadow-indigo-500/10">
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-indigo-500/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="text-indigo-400" size={18} />
                    <h3 className="font-bold text-sm tracking-wide uppercase">AI Data Analyst</h3>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-green-500/10 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] text-green-500 font-bold uppercase">Reasoning Active</span>
                </div>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 terminal-scroll bg-slate-900/40">
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${msg.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-tr-none'
                                : 'glass-indigo text-slate-200 border-indigo-500/30 rounded-tl-none font-mono'
                                }`}>
                                {msg.role === 'agent' && (
                                    <div className="flex items-center gap-2 mb-2 text-indigo-400">
                                        <Bot size={14} />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Thought Engine</span>
                                    </div>
                                )}
                                <div className="whitespace-pre-wrap">
                                    {msg.content.split('\n').map((line, idx) => {
                                        // Bold text **text**
                                        if (line.includes('**')) {
                                            const parts = line.split('**');
                                            return (
                                                <div key={idx} className="leading-relaxed">
                                                    {parts.map((part, i) =>
                                                        i % 2 === 1 ? <strong key={i} className="font-bold text-white">{part}</strong> : part
                                                    )}
                                                </div>
                                            );
                                        }
                                        // Bullet points
                                        if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                                            return <div key={idx} className="ml-2 leading-relaxed">{line}</div>;
                                        }
                                        // Emoji lines (special formatting)
                                        if (line.includes('💰') || line.includes('🏢') || line.includes('📊')) {
                                            return <div key={idx} className="leading-relaxed text-cyan-300">{line}</div>;
                                        }
                                        return <div key={idx} className="leading-relaxed">{line}</div>;
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {isTyping && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                            <div className="glass-indigo p-4 rounded-2xl rounded-tl-none flex gap-1">
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Input Area */}
            <form onSubmit={handleQuery} className="p-4 bg-slate-900/60 border-t border-white/5">
                <div className="relative">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask agent to explain trends..."
                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm outline-none focus:border-indigo-500/50 transition-colors"
                    />
                    <button
                        type="submit"
                        className="absolute right-2 top-1.5 p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all active:scale-95"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
}
