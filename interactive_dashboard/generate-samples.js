import * as XLSX from 'xlsx';

// 1. Hospital Performance Data
const performanceData = [
    ["Month", "Department", "Efficiency", "Revenue"],
    ["Jan", "Cardiology", 92, 45000],
    ["Jan", "Pediatrics", 88, 32000],
    ["Feb", "Cardiology", 95, 48000],
    ["Feb", "Pediatrics", 90, 34000],
    ["Mar", "Cardiology", 94, 51000],
    ["Mar", "Pediatrics", 92, 38000],
    ["Apr", "Cardiology", 97, 55000],
    ["Apr", "Pediatrics", 95, 42000]
];
const ws1 = XLSX.utils.aoa_to_sheet(performanceData);
const wb1 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb1, ws1, "Performance");
XLSX.writeFile(wb1, "hospital_performance.xlsx");

// 2. Patient Analytics
const patientData = [
    ["Date", "PatientName", "Age", "WaitTime_Min", "Satisfaction"],
    ["2024-01-01", "John Doe", 45, 12, 5],
    ["2024-01-01", "Jane Smith", 32, 25, 4],
    ["2024-01-02", "Robert Brown", 67, 8, 5],
    ["2024-01-02", "Emily Davis", 21, 45, 2],
    ["2024-01-03", "Michael Wilson", 54, 15, 4],
    ["2024-01-03", "Sarah Miller", 29, 20, 4]
];
const ws2 = XLSX.utils.aoa_to_sheet(patientData);
const wb2 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb2, ws2, "Patients");
XLSX.writeFile(wb2, "patient_analytics.xlsx");

// 3. AI Agent Metrics
const agentData = [
    ["Timestamp", "AgentID", "TokensPerSec", "ReasoningConfidence", "ErrorRate"],
    ["11:00", "SymptomAnalyzer-01", 1250, 0.98, 0.01],
    ["11:15", "SymptomAnalyzer-01", 1320, 0.97, 0.02],
    ["11:00", "BillingBot-04", 850, 0.99, 0.00],
    ["11:15", "BillingBot-04", 900, 0.99, 0.01],
    ["11:30", "SymptomAnalyzer-01", 1100, 0.96, 0.03],
    ["11:30", "BillingBot-04", 950, 0.98, 0.01]
];
const ws3 = XLSX.utils.aoa_to_sheet(agentData);
const wb3 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb3, ws3, "AgentStats");
XLSX.writeFile(wb3, "ai_agent_metrics.xlsx");

console.log("Sample files generated successfully.");
