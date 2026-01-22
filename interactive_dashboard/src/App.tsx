import React, { useState, useMemo, useCallback } from 'react';
import {
  Bot,
  Cpu,
  Activity,
  ShieldCheck,
  Terminal as TerminalIcon,
  ChevronRight,
  Zap,
  LayoutDashboard,
  BrainCircuit,
  AlertCircle,
  FileSpreadsheet,
  PieChart as PieIcon,
  BarChart3,
  Search
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import DataUploader from './components/DataUploader';
import AIAnalyst from './components/AIAnalyst';
import DrillDownPanel from './components/DrillDownPanel';

const INITIAL_MOCK_DATA = [
  { name: '00:00', load: 12, value: 120 },
  { name: '04:00', load: 8, value: 80 },
  { name: '08:00', load: 45, value: 450 },
  { name: '12:00', load: 78, value: 780 },
  { name: '16:00', load: 62, value: 620 },
  { name: '20:00', load: 35, value: 350 },
  { name: '23:59', load: 15, value: 150 },
];

const logs = [
  { id: 1, time: '11:04:12', agent: 'SymptomAnalyzer', action: 'Processing input: "Persistent cough for 3 days"', status: 'success' },
  { id: 2, time: '11:04:45', agent: 'SecurityEngine', action: 'Verifying patient credentials...', status: 'success' },
  { id: 3, time: '11:26:05', agent: 'ExcelBot', action: 'Awaiting data ingestion for intelligence modeling...', status: 'pending' },
];

const COLORS = ['#06b6d4', '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b'];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [datasets, setDatasets] = useState<Record<string, any[]>>({});
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [drillDownInfo, setDrillDownInfo] = useState<{ title: string; data: any[] } | null>(null);
  const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);

  const handleDataLoaded = useCallback((newDatasets: Record<string, any[]>) => {
    console.log('App received datasets:', Object.keys(newDatasets));
    setDatasets(prev => ({ ...prev, ...newDatasets }));
    // Automatically select the first new file
    const firstNewFile = Object.keys(newDatasets)[0];
    if (firstNewFile) setSelectedFile(firstNewFile);
    setActiveTab('analytics');
  }, []);

  const chartData = useMemo(() => {
    const activeData = selectedFile ? datasets[selectedFile] : null;
    if (!activeData || activeData.length === 0) return INITIAL_MOCK_DATA;

    return activeData.slice(0, 15).map((row, idx) => {
      const keys = Object.keys(row);
      return {
        name: row[keys[0]]?.toString().slice(0, 10) || `Row ${idx}`,
        value: typeof row[keys[keys.length - 1]] === 'number' ? row[keys[keys.length - 1]] : parseFloat(row[keys[1]]) || 0,
        load: Math.random() * 100,
        originalRecord: row
      };
    });
  }, [datasets, selectedFile]);

  const handleChartClick = useCallback((data: any, titlePrefix: string) => {
    if (data && data.activePayload && data.activePayload.length > 0) {
      const point = data.activePayload[0].payload;
      setDrillDownInfo({
        title: `${titlePrefix}: ${point.name}`,
        data: [point.originalRecord]
      });
      setIsDrillDownOpen(true);
    }
  }, []);

  const handleGlobalDrillDown = useCallback((title: string) => {
    const activeData = selectedFile ? datasets[selectedFile] : null;
    if (activeData) {
      setDrillDownInfo({
        title: `${title}: ${selectedFile}`,
        data: activeData
      });
      setIsDrillDownOpen(true);
    } else {
      // Fallback for mock data or no file selected
      setDrillDownInfo({
        title: `Global Manifest (Mock Data)`,
        data: INITIAL_MOCK_DATA
      });
      setIsDrillDownOpen(true);
    }
  }, [datasets, selectedFile]);

  const totalRecords = Object.values(datasets).reduce((acc, curr) => acc + curr.length, 0);

  return (
    <div className="flex h-screen bg-brand-navy text-slate-100 font-sans lg:p-4 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 glass rounded-3xl p-6 mr-4 border-white/5">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-gradient-to-br from-cyan-400 to-indigo-600 p-2 rounded-xl shadow-lg shadow-cyan-500/20">
            <BrainCircuit size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Agentic OS
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="Overview" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <SidebarItem icon={<FileSpreadsheet size={20} />} label="Data Ingestion" active={activeTab === 'ingestion'} onClick={() => setActiveTab('ingestion')} />
          <SidebarItem icon={<Activity size={20} />} label="Insight Explorer" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <SidebarItem icon={<Bot size={20} />} label="AI Analyst" active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
          <SidebarItem icon={<ShieldCheck size={20} />} label="Project Security" />
        </nav>

        <div className="mt-auto px-4 py-3 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase text-slate-400">System Pulse</span>
          </div>
          <div className="flex gap-1 h-3 items-end">
            {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4].map((h, i) => (
              <motion.div
                key={i}
                animate={{ height: [`${h * 100}%`, `${(h * 0.5) * 100}%`, `${h * 100}%`] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.1 }}
                className="flex-1 bg-cyan-500/40 rounded-t-sm"
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pr-2 custom-scroll">
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-white/5 shrink-0">
          <div>
            <h2 className="text-2xl font-bold">Intelligence Dashboard</h2>
            <div className="flex items-center gap-3">
              <p className="text-slate-400 text-sm">
                {totalRecords > 0
                  ? `Analyzing ${totalRecords} records across ${Object.keys(datasets).length} files.`
                  : "Ready for multi-modal ingestion."}
              </p>
              {totalRecords > 0 && (
                <span className="px-2 py-0.5 bg-green-500/10 text-green-400 text-[10px] font-bold rounded-md border border-green-500/20 uppercase tracking-tighter">Live Dataset</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="text"
                placeholder="Search resources..."
                className="bg-slate-800/50 border border-white/5 rounded-full py-2 pl-10 pr-4 text-xs outline-none focus:border-cyan-400/50 transition-all w-48"
              />
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-white/5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
              <span className="text-xs font-medium uppercase tracking-wider text-slate-300">Agentic Engine Ready</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="overview">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard title="Total Agents" value="14" sub="3 New Today" icon={<Cpu className="text-cyan-400" />} color="cyan" />
                <StatCard title="Avg Reasoning" value="1.2s" sub="-14% vs last hour" icon={<Zap className="text-amber-400" />} color="amber" />
                <StatCard title="Task Success" value="99.9%" sub="1 Minor Alert" icon={<ShieldCheck className="text-indigo-400" />} color="indigo" />
                <StatCard
                  title="Total Manifest"
                  value={totalRecords > 0 ? totalRecords.toLocaleString() : "2,482"}
                  sub={totalRecords > 0 ? `${Object.keys(datasets).length} Active Files` : "+12% peak"}
                  icon={<Activity className="text-rose-400" />}
                  color="rose"
                  onExplore={() => handleGlobalDrillDown('Full Ingested Manifest')}
                />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 glass rounded-3xl p-6 relative overflow-hidden h-[450px]">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Activity className="text-cyan-400" size={18} />
                      Cross-File Pulse
                    </h3>
                  </div>
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} onClick={(data) => handleChartClick(data, 'Pulse Point')}>
                        <defs>
                          <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="load"
                          stroke="#06b6d4"
                          fillOpacity={1}
                          fill="url(#colorLoad)"
                          strokeWidth={3}
                          cursor="pointer"
                          animationDuration={1500}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="absolute top-6 right-6 flex items-center gap-1.5 px-2.5 py-1 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                    <span className="text-[10px] font-bold text-cyan-300 uppercase">Real-time Feedback</span>
                  </div>
                </div>

                <div className="glass rounded-3xl p-6 bg-slate-900/40">
                  <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-slate-200">
                    <TerminalIcon className="text-indigo-400" size={18} />
                    Agent Reasoning Log
                  </h3>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scroll">
                    {logs.map((log) => (
                      <div key={log.id} className="text-sm font-mono border-l-2 border-indigo-500/30 pl-4 py-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-indigo-400 text-xs font-bold">[{log.agent}]</span>
                          <span className="text-slate-500 text-[10px]">{log.time}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{log.action}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setActiveTab('ingestion')}
                    className="mt-8 w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2 hover:shadow-cyan-400/20 active:scale-[0.98]"
                  >
                    Ingest More Files
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'ingestion' && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} key="ingestion" className="max-w-2xl mx-auto py-12">
              <DataUploader onDataLoaded={handleDataLoaded} />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key="analytics">
              {totalRecords === 0 ? (
                <div className="bg-slate-800/20 border border-white/5 rounded-3xl p-20 flex flex-col items-center justify-center text-center">
                  <div className="p-5 bg-indigo-500/20 rounded-full mb-6">
                    <FileSpreadsheet className="text-indigo-400" size={48} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No active datasets detected</h3>
                  <p className="text-slate-400 max-w-sm mb-8 italic">Ingest files to unlock granular visualization and cross-file intelligence modeling.</p>
                  <button
                    onClick={() => setActiveTab('ingestion')}
                    className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/20"
                  >
                    Go to Ingestion
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <BarChart3 className="text-indigo-400" />
                      Insight Explorer
                    </h3>

                    {Object.keys(datasets).length > 0 && (
                      <div className="flex items-center gap-2 glass p-1.5 rounded-xl border-white/10 shrink-0">
                        <FileSpreadsheet className="text-slate-400 ml-2" size={16} />
                        <select
                          value={selectedFile || ''}
                          onChange={(e) => setSelectedFile(e.target.value)}
                          className="bg-transparent text-xs font-bold text-slate-200 outline-none pr-4"
                        >
                          {Object.keys(datasets).map(name => (
                            <option key={name} value={name} className="bg-slate-900">{name}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button className="p-2 glass rounded-lg hover:bg-white/10 text-slate-300 transition-colors"><PieIcon size={18} /></button>
                      <button className="p-2 glass rounded-lg bg-indigo-500/20 text-indigo-400 border-indigo-500/30"><BarChart3 size={18} /></button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass rounded-3xl p-8 h-[500px]">
                      <div className="flex items-center justify-between mb-8">
                        <p className="text-sm text-slate-400 uppercase tracking-widest font-bold">Primary Trend Analysis</p>
                        <button
                          onClick={() => handleGlobalDrillDown('Deep Analysis')}
                          className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 uppercase tracking-tighter"
                        >
                          Drill Down <ChevronRight size={10} />
                        </button>
                      </div>
                      <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} onClick={(data) => handleChartClick(data, 'Trend Item')}>
                            <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip
                              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]} cursor="pointer">
                              {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <AIAnalyst datasets={datasets} />
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="ai" className="max-w-4xl mx-auto">
              <AIAnalyst datasets={datasets} />
            </motion.div>
          )}
        </AnimatePresence>

        <DrillDownPanel
          isOpen={isDrillDownOpen}
          onClose={() => setIsDrillDownOpen(false)}
          title={drillDownInfo?.title || 'Granular Data'}
          data={drillDownInfo?.data || []}
        />
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${active
        ? 'bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 text-white border border-white/10 shadow-lg'
        : 'text-slate-400 hover:text-white hover:bg-white/5'
        }`}
    >
      {React.cloneElement(icon, { size: 18, className: active ? 'text-cyan-400' : '' })}
      {label}
    </button>
  );
}

function StatCard({ title, value, sub, icon, color, onExplore }: any) {
  const colors: any = {
    cyan: 'shadow-cyan-500/10 border-cyan-500/20',
    amber: 'shadow-amber-500/10 border-amber-500/20',
    indigo: 'shadow-indigo-500/10 border-indigo-500/20',
    rose: 'shadow-rose-500/10 border-rose-500/20'
  };

  return (
    <div
      onClick={onExplore}
      className={`glass p-6 rounded-3xl border ${colors[color]} hover:bg-white/10 transition-all cursor-pointer group relative overflow-hidden`}
    >
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className={`p-2 rounded-xl bg-slate-800 group-hover:bg-slate-700 transition-colors`}>
          {icon}
        </div>
        <AlertCircle size={14} className="text-slate-600" />
      </div>
      <div className="relative z-10">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
        <div className="text-2xl font-bold text-white mb-2">{value}</div>
        <p className="text-[10px] text-slate-500 font-medium">{sub}</p>
      </div>
      {onExplore && (
        <div className="mt-4 flex items-center gap-1 text-[9px] font-bold text-indigo-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
          Explore Data <ChevronRight size={10} />
        </div>
      )}

      {/* Decorative background element */}
      <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full blur-3xl opacity-10 ${color === 'cyan' ? 'bg-cyan-500' :
          color === 'amber' ? 'bg-amber-500' :
            color === 'indigo' ? 'bg-indigo-500' : 'bg-rose-500'
        }`}></div>
    </div>
  );
}

