import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Download, Table as TableIcon, Filter, ArrowUpDown, ArrowUp, ArrowDown, Hash, Calendar, Type, Layers, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DrillDownPanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: any[];
}

type ColumnType = 'numeric' | 'date' | 'categorical';
type AggregationType = 'sum' | 'avg' | 'count' | 'min' | 'max';
type SortDirection = 'asc' | 'desc' | null;

interface SortConfig {
  column: string;
  direction: SortDirection;
}

interface ColumnInfo {
  name: string;
  type: ColumnType;
}

const CHART_COLORS = ['#06b6d4', '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b'];


// Utility: Detect column types
const detectColumnTypes = (data: any[]): ColumnInfo[] => {
  if (!data || data.length === 0) return [];

  const sample = data[0];
  const columns = Object.keys(sample);

  return columns.map(col => {
    const values = data.slice(0, 100).map(row => row[col]).filter(v => v != null);

    // Check if numeric
    const numericCount = values.filter(v => typeof v === 'number' || !isNaN(parseFloat(String(v)))).length;
    if (numericCount / values.length > 0.8) {
      return { name: col, type: 'numeric' as ColumnType };
    }

    // Check if date
    const dateCount = values.filter(v => {
      const str = String(v);
      return !isNaN(Date.parse(str)) && (str.includes('-') || str.includes('/'));
    }).length;
    if (dateCount / values.length > 0.8) {
      return { name: col, type: 'date' as ColumnType };
    }

    return { name: col, type: 'categorical' as ColumnType };
  });
};

// Utility: Group by column with aggregations
const aggregateByColumn = (data: any[], groupCol: string, numericCols: string[], aggType: AggregationType) => {
  const groups: Record<string, any[]> = {};

  data.forEach(row => {
    const key = String(row[groupCol] || 'Unknown');
    if (!groups[key]) groups[key] = [];
    groups[key].push(row);
  });

  return Object.entries(groups).map(([key, rows]) => {
    const result: any = { [groupCol]: key, _count: rows.length };

    numericCols.forEach(col => {
      const values = rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));

      if (values.length === 0) {
        result[col] = 0;
        return;
      }

      switch (aggType) {
        case 'sum':
          result[col] = values.reduce((a, b) => a + b, 0);
          break;
        case 'avg':
          result[col] = values.reduce((a, b) => a + b, 0) / values.length;
          break;
        case 'count':
          result[col] = values.length;
          break;
        case 'min':
          result[col] = Math.min(...values);
          break;
        case 'max':
          result[col] = Math.max(...values);
          break;
      }
    });

    return result;
  });
};

// Utility: Format value based on type
const formatValue = (value: any, type: ColumnType): string => {
  if (value == null) return '-';

  if (type === 'numeric') {
    const num = parseFloat(value);
    return isNaN(num) ? String(value) : num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  if (type === 'date') {
    const date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
  }

  return String(value);
};

export default function DrillDownPanel({ isOpen, onClose, title, data }: DrillDownPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [groupByColumn, setGroupByColumn] = useState<string>('');
  const [aggregationType, setAggregationType] = useState<AggregationType>('sum');
  const [viewMode, setViewMode] = useState<'detailed' | 'grouped'>('detailed');

  const columnInfo = useMemo(() => detectColumnTypes(data), [data]);

  const numericColumns = useMemo(() =>
    columnInfo.filter(c => c.type === 'numeric').map(c => c.name),
    [columnInfo]
  );

  const categoricalColumns = useMemo(() =>
    columnInfo.filter(c => c.type === 'categorical').map(c => c.name),
    [columnInfo]
  );

  // Initialize selected columns with all numeric columns
  useMemo(() => {
    if (numericColumns.length > 0 && selectedColumns.length === 0) {
      setSelectedColumns(numericColumns.slice(0, 3)); // Select first 3 by default
    }
  }, [numericColumns]);

  const processedData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(row =>
        Object.values(row).some(val =>
          String(val).toLowerCase().includes(lowerQuery)
        )
      );
    }

    // Apply grouping
    if (viewMode === 'grouped' && groupByColumn) {
      result = aggregateByColumn(result, groupByColumn, selectedColumns, aggregationType);
    }

    // Apply sorting
    if (sortConfig.length > 0) {
      result.sort((a, b) => {
        for (const { column, direction } of sortConfig) {
          if (direction === null) continue;

          const aVal = a[column];
          const bVal = b[column];

          let comparison = 0;

          // Numeric comparison
          const aNum = parseFloat(aVal);
          const bNum = parseFloat(bVal);
          if (!isNaN(aNum) && !isNaN(bNum)) {
            comparison = aNum - bNum;
          } else {
            // String comparison
            comparison = String(aVal).localeCompare(String(bVal));
          }

          if (comparison !== 0) {
            return direction === 'asc' ? comparison : -comparison;
          }
        }
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, sortConfig, viewMode, groupByColumn, selectedColumns, aggregationType]);

  const handleSort = (column: string) => {
    setSortConfig(prev => {
      const existing = prev.find(s => s.column === column);

      if (!existing) {
        return [{ column, direction: 'asc' }];
      }

      if (existing.direction === 'asc') {
        return prev.map(s => s.column === column ? { ...s, direction: 'desc' as SortDirection } : s);
      }

      return prev.filter(s => s.column !== column);
    });
  };

  const getSortIcon = (column: string) => {
    const sort = sortConfig.find(s => s.column === column);
    if (!sort || sort.direction === null) return <ArrowUpDown size={12} className="text-slate-600" />;
    return sort.direction === 'asc'
      ? <ArrowUp size={12} className="text-indigo-400" />
      : <ArrowDown size={12} className="text-indigo-400" />;
  };

  const getColumnIcon = (type: ColumnType) => {
    switch (type) {
      case 'numeric': return <Hash size={12} className="text-cyan-400" />;
      case 'date': return <Calendar size={12} className="text-amber-400" />;
      default: return <Type size={12} className="text-slate-400" />;
    }
  };

  const toggleColumnSelection = (column: string) => {
    setSelectedColumns(prev =>
      prev.includes(column)
        ? prev.filter(c => c !== column)
        : [...prev, column]
    );
  };

  if (!data || data.length === 0) return null;

  const headers = viewMode === 'grouped' && groupByColumn
    ? [groupByColumn, '_count', ...selectedColumns]
    : Object.keys(data[0]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-4xl bg-slate-900 border-l border-white/10 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-md">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                    <TableIcon size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <p className="text-xs text-slate-400">
                      Showing {processedData.length} of {data.length} records
                      {viewMode === 'grouped' && groupByColumn && ` • Grouped by ${groupByColumn}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="text"
                  placeholder="Filter records..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-indigo-500/50 transition-all font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Analytics Toolbar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Column Selector */}
                <div className="glass-indigo p-3 rounded-xl border-indigo-500/20">
                  <label className="text-[10px] font-bold uppercase text-indigo-300 mb-2 flex items-center gap-1">
                    <Filter size={10} /> Numeric Columns
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto custom-scroll">
                    {numericColumns.map(col => (
                      <button
                        key={col}
                        onClick={() => toggleColumnSelection(col)}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${selectedColumns.includes(col)
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                          }`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Group By */}
                <div className="glass-indigo p-3 rounded-xl border-indigo-500/20">
                  <label className="text-[10px] font-bold uppercase text-indigo-300 mb-2 flex items-center gap-1">
                    <Layers size={10} /> Group By
                  </label>
                  <select
                    value={groupByColumn}
                    onChange={(e) => {
                      setGroupByColumn(e.target.value);
                      setViewMode(e.target.value ? 'grouped' : 'detailed');
                    }}
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-1.5 px-2 text-xs text-white outline-none"
                  >
                    <option value="">None</option>
                    {categoricalColumns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>

                {/* Aggregation Type */}
                <div className="glass-indigo p-3 rounded-xl border-indigo-500/20">
                  <label className="text-[10px] font-bold uppercase text-indigo-300 mb-2 flex items-center gap-1">
                    <BarChart3 size={10} /> Aggregation
                  </label>
                  <select
                    value={aggregationType}
                    onChange={(e) => setAggregationType(e.target.value as AggregationType)}
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-1.5 px-2 text-xs text-white outline-none hover:border-indigo-500/50 transition-colors"
                  >
                    <option value="sum">Sum</option>
                    <option value="avg">Average</option>
                    <option value="count">Count</option>
                    <option value="min">Minimum</option>
                    <option value="max">Maximum</option>
                  </select>
                  {!groupByColumn && (
                    <p className="text-[9px] text-amber-400 mt-1.5 italic">
                      Select "Group By" to apply
                    </p>
                  )}
                  {groupByColumn && (
                    <p className="text-[9px] text-green-400 mt-1.5 flex items-center gap-1">
                      ✓ Active on {groupByColumn}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 custom-scroll">
              {/* Chart Visualization - Only show when grouped */}
              {viewMode === 'grouped' && groupByColumn && processedData.length > 0 && selectedColumns.length > 0 && (
                <div className="mb-6 bg-slate-800/20 rounded-2xl border border-white/5 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <BarChart3 size={16} className="text-cyan-400" />
                      {aggregationType.charAt(0).toUpperCase() + aggregationType.slice(1)} by {groupByColumn}
                    </h4>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {processedData.length} groups • {selectedColumns[0]} metric
                    </div>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={processedData.slice(0, 10)}>
                        <XAxis
                          dataKey={groupByColumn}
                          stroke="#64748b"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis
                          stroke="#64748b"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            fontSize: '12px'
                          }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Bar
                          dataKey={selectedColumns[0]}
                          radius={[6, 6, 0, 0]}
                        >
                          {processedData.slice(0, 10).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {processedData.length > 10 && (
                    <p className="text-[10px] text-slate-500 text-center mt-3 italic">
                      Showing top 10 groups. View table below for complete data.
                    </p>
                  )}
                </div>
              )}

              {/* Table View */}
              <div className="bg-slate-800/20 rounded-2xl border border-white/5 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10">
                        {headers.map((header) => {
                          const colInfo = columnInfo.find(c => c.name === header);
                          const isCountCol = header === '_count';

                          return (
                            <th
                              key={header}
                              onClick={() => handleSort(header)}
                              className="px-5 py-4 font-bold text-indigo-300 uppercase tracking-widest text-[9px] cursor-pointer hover:bg-white/5 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                {isCountCol ? <Hash size={10} className="text-rose-400" /> : getColumnIcon(colInfo?.type || 'categorical')}
                                <span>{isCountCol ? 'Count' : header}</span>
                                {getSortIcon(header)}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {processedData.map((row, i) => (
                        <tr key={i} className="hover:bg-indigo-500/5 transition-colors group">
                          {headers.map((header) => {
                            const colInfo = columnInfo.find(c => c.name === header);
                            const value = row[header];
                            const isHighlighted = selectedColumns.includes(header);

                            return (
                              <td
                                key={`${i}-${header}`}
                                className={`px-5 py-4 font-medium truncate max-w-[240px] ${isHighlighted
                                  ? 'text-cyan-300 font-bold'
                                  : 'text-slate-300'
                                  }`}
                              >
                                {header === '_count'
                                  ? value
                                  : formatValue(value, colInfo?.type || 'categorical')
                                }
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {processedData.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <Search size={48} className="mb-4 opacity-20" />
                  <p className="text-sm">No records match your filter</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/5 bg-slate-900/80 flex items-center justify-between">
              <button className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 transition-all border border-white/5">
                <Download size={14} />
                Export Analysis
              </button>
              <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                {sortConfig.length > 0 && (
                  <span className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded-md">
                    Sorted by {sortConfig.length} column{sortConfig.length > 1 ? 's' : ''}
                  </span>
                )}
                {selectedColumns.length > 0 && (
                  <span className="px-2 py-1 bg-cyan-500/10 text-cyan-400 rounded-md">
                    {selectedColumns.length} column{selectedColumns.length > 1 ? 's' : ''} selected
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
