"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, DollarSign, Users, Activity, TrendingUp, ArrowDown, ArrowUp, Download } from 'lucide-react';
import { cn } from "@/lib/utils";

interface TimeRangeStats {
    totalAppointments: number;
    completed: number;
    cancelled: number;
    uniquePatients: number;
    revenue: number;
    utilization: number;
    unfilled: number;
    data?: any[]; // Raw data for download
}

interface TrendData {
    date: string;
    count: number;
    revenue: number;
    patients: number;
}

interface AnalyticsDashboardProps {
    daily: TimeRangeStats;
    weekly: TimeRangeStats;
    monthly: TimeRangeStats;
    yearly: TimeRangeStats;
    trends: {
        daily: TrendData[];
        weekly: TrendData[];
        monthly: TrendData[];
        yearly: TrendData[];
    };
    currency?: string;
}

export default function AnalyticsDashboard({ daily, weekly, monthly, yearly, trends, currency = '$' }: AnalyticsDashboardProps) {
    const [range, setRange] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
    const [metric, setMetric] = useState<'count' | 'revenue' | 'patients' | 'utilization'>('count');

    const stats = { daily, weekly, monthly, yearly }[range];
    const trendData = trends[range];

    const labels = {
        daily: "Today's",
        weekly: "This Week's",
        monthly: "This Month's",
        yearly: "This Year's"
    };

    const handleDownload = (format: 'csv') => {
        if (!stats.data || stats.data.length === 0) {
            alert("No data to download.");
            return;
        }

        if (format === 'csv') {
            const headers = ["ID", "Date", "Time", "Patient", "Type", "Status", "Revenue Est."];
            const rows = stats.data.map((appt: any) => [
                appt.id,
                new Date(appt.startTime).toLocaleDateString(),
                new Date(appt.startTime).toLocaleTimeString(),
                appt.patient?.user.name || 'Unknown',
                appt.type || 'Standard',
                appt.status,
                appt.consultation?.billingAmount || (appt.status === 'COMPLETED' ? '150' : '0')
            ]);

            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            // Explicitly set download property
            link.download = `report_${range}_${new Date().getTime()}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">Performance Analytics</h3>
                <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
                    <div className="flex bg-muted p-1 rounded-lg w-full sm:w-auto overflow-x-auto no-scrollbar">
                        {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((r) => (
                            <button
                                key={r}
                                onClick={() => setRange(r)}
                                className={cn(
                                    "flex-1 sm:flex-none px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors capitalize whitespace-nowrap",
                                    range === r
                                        ? "bg-background text-foreground shadow-sm"
                                        : "text-muted-foreground hover:bg-background/50"
                                )}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => handleDownload('csv')}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 border border-input rounded-lg hover:bg-accent text-xs sm:text-sm font-medium transition-colors h-[38px]"
                        title="Download Report"
                    >
                        <Download size={14} />
                        <span>Export CSV</span>
                    </button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Appointments"
                    value={stats.totalAppointments}
                    icon={<Calendar className="h-4 w-4 text-brand-cyan" />}
                    description={`${labels[range]} scheduled volume`}
                    active={metric === 'count'}
                    onClick={() => setMetric('count')}
                />
                <StatCard
                    title="Resource Utilization"
                    value={`${stats.utilization}%`}
                    icon={<Activity className="h-4 w-4 text-brand-green" />}
                    description={`${stats.unfilled} unfilled slots`}
                    active={metric === 'utilization'}
                    onClick={() => setMetric('utilization')}
                />
                <StatCard
                    title="Unique Patients"
                    value={stats.uniquePatients}
                    icon={<Users className="h-4 w-4 text-orange-500" />}
                    description="Distinct individuals seen"
                    active={metric === 'patients'}
                    onClick={() => setMetric('patients')}
                />
                <StatCard
                    title="Estimated Revenue"
                    value={`${currency}${stats.revenue.toLocaleString()}`}
                    icon={<DollarSign className="h-4 w-4 text-yellow-500" />}
                    description="Based on billing records"
                    active={metric === 'revenue'}
                    onClick={() => setMetric('revenue')}
                />
            </div>

            {/* Chart Area */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm min-h-[350px] flex flex-col items-center text-center">
                <h4 className="text-lg font-medium mb-6 flex items-center justify-center gap-2">
                    {metric === 'count' && <Calendar className="h-5 w-5 text-brand-cyan" />}
                    {metric === 'revenue' && <DollarSign className="h-5 w-5 text-yellow-500" />}
                    {metric === 'patients' && <Users className="h-5 w-5 text-orange-500" />}
                    {metric === 'utilization' && <Activity className="h-5 w-5 text-brand-green" />}
                    <span>
                        {metric === 'count' ? 'Appointment Distribution' :
                            metric === 'revenue' ? 'Revenue Trend' :
                                metric === 'patients' ? 'Patient Visits' : 'Resource Utilization'}
                        ({range})
                    </span>
                </h4>

                <div className="w-full h-[300px] mt-4">
                    {trendData && trendData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData} margin={{ left: 20, right: 20, top: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                                    tickLine={false}
                                    axisLine={false}
                                    dy={10}
                                />
                                <YAxis
                                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                                    tickLine={false}
                                    axisLine={false}
                                    allowDecimals={false}
                                    tickFormatter={(value) => metric === 'revenue' ? `${currency}${value}` : metric === 'utilization' ? `${value}%` : value}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                                    cursor={{ stroke: "hsl(var(--muted-foreground))", strokeWidth: 1, strokeDasharray: "4 4" }}
                                    formatter={(value: any, name: any, props: any) => {
                                        if (metric === 'revenue') return [`${currency}${value}`, 'Revenue'];
                                        if (metric === 'patients') return [value, 'Patients'];
                                        if (metric === 'utilization') return [`${value}%`, 'Utilization'];
                                        return [value, 'Booked Slots'];
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey={
                                        metric === 'revenue' ? 'revenue' :
                                            metric === 'patients' ? 'patients' :
                                                metric === 'utilization' ? 'utilization' : 'count'
                                    }
                                    stroke={
                                        metric === 'count' ? "#06b6d4" : // brand-cyan (cyan-500)
                                            metric === 'revenue' ? "#eab308" : // yellow-500
                                                metric === 'patients' ? "#f97316" : "#22c55e" // orange-500 : green-500
                                    }
                                    strokeWidth={3}
                                    dot={{ fill: "hsl(var(--background))", strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground animate-in fade-in zoom-in duration-300">
                            <Activity className="h-10 w-10 mb-3 opacity-20" />
                            <p className="text-sm font-medium">No activity to display for this period</p>
                            <p className="text-xs opacity-70">Try selecting a different time range</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, description, active, onClick }: { title: string, value: string | number, icon: React.ReactNode, description: string, active?: boolean, onClick?: () => void }) {
    return (
        <Card
            className={`shadow-sm bg-card border-l-4 transition-all duration-200 ${onClick ? 'cursor-pointer hover:shadow-md hover:translate-y-[-2px]' : ''} ${active ? 'ring-2 ring-primary/20 border-l-primary' : 'border-l-transparent'}`}
            onClick={onClick}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center">
                    {icon}
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground mt-1">{description}</p>
            </CardContent>
        </Card>
    );
}
