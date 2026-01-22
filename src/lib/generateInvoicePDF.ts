import jsPDF from 'jspdf';

interface InvoiceData {
    invoiceNumber: string;
    date: string;
    hospitalName: string;
    hospitalAddress?: string;
    hospitalPhone?: string;
    hospitalEmail?: string;
    patientName: string;
    patientEmail: string;
    doctorName: string;
    departmentName: string;
    diagnosis: string;
    prescription: string;
    billingAmount: number;
    currency?: string;
}

export function generateInvoicePDF(data: InvoiceData) {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Hospital Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(data.hospitalName, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;

    // Hospital Details
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    if (data.hospitalAddress) {
        doc.text(data.hospitalAddress, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 5;
    }
    if (data.hospitalPhone || data.hospitalEmail) {
        const contactInfo = [data.hospitalPhone, data.hospitalEmail].filter(Boolean).join(' | ');
        doc.text(contactInfo, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 5;
    }

    // Divider
    yPosition += 5;
    doc.setLineWidth(0.5);
    doc.line(15, yPosition, pageWidth - 15, yPosition);
    yPosition += 10;

    // Invoice Title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('MEDICAL INVOICE', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    // Invoice Details
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice Number: ${data.invoiceNumber}`, 15, yPosition);
    doc.text(`Date: ${data.date}`, pageWidth - 15, yPosition, { align: 'right' });
    yPosition += 10;

    // Patient Information
    doc.setFont('helvetica', 'bold');
    doc.text('Patient Information:', 15, yPosition);
    yPosition += 6;
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${data.patientName}`, 15, yPosition);
    yPosition += 5;
    doc.text(`Email: ${data.patientEmail}`, 15, yPosition);
    yPosition += 10;

    // Doctor Information
    doc.setFont('helvetica', 'bold');
    doc.text('Consultation Details:', 15, yPosition);
    yPosition += 6;
    doc.setFont('helvetica', 'normal');
    doc.text(`Doctor: ${data.doctorName}`, 15, yPosition);
    yPosition += 5;
    doc.text(`Department: ${data.departmentName}`, 15, yPosition);
    yPosition += 10;

    // Diagnosis
    doc.setFont('helvetica', 'bold');
    doc.text('Diagnosis:', 15, yPosition);
    yPosition += 6;
    doc.setFont('helvetica', 'normal');
    const diagnosisLines = doc.splitTextToSize(data.diagnosis, pageWidth - 30);
    doc.text(diagnosisLines, 15, yPosition);
    yPosition += diagnosisLines.length * 5 + 5;

    // Prescription
    doc.setFont('helvetica', 'bold');
    doc.text('Prescription:', 15, yPosition);
    yPosition += 6;
    doc.setFont('helvetica', 'normal');
    const prescriptionLines = doc.splitTextToSize(data.prescription, pageWidth - 30);
    doc.text(prescriptionLines, 15, yPosition);
    yPosition += prescriptionLines.length * 5 + 10;

    // Billing Amount
    yPosition += 5;
    doc.setLineWidth(0.3);
    doc.line(15, yPosition, pageWidth - 15, yPosition);
    yPosition += 8;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Total Amount:', 15, yPosition);
    const currencySymbol = data.currency || '$';
    doc.text(`${currencySymbol}${data.billingAmount.toFixed(2)}`, pageWidth - 15, yPosition, { align: 'right' });
    yPosition += 3;
    doc.line(15, yPosition, pageWidth - 15, yPosition);

    // Footer
    yPosition = doc.internal.pageSize.getHeight() - 20;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for choosing our services. Get well soon!', pageWidth / 2, yPosition, { align: 'center' });

    // Save the PDF
    const safeInvoiceNumber = data.invoiceNumber.replace(/[^a-z0-9]/gi, '_');
    doc.save(`invoice_${safeInvoiceNumber}.pdf`);
}
