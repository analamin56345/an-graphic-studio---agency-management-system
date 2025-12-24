
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Client } from '../types';

export const generateClientPDF = (client: Client) => {
  const doc = new jsPDF() as any;
  
  // Header
  doc.setFillColor(30, 30, 30);
  doc.rect(0, 0, 210, 25, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('AN GRAPHIC STUDIO', 15, 12);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('CLIENT DOSSIER | PRIVATE & CONFIDENTIAL', 15, 18);
  
  // Body Content
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 145, 35);
  
  const data = [
    ['Client ID', client.id],
    ['Full Name', client.name],
    ['Contact Info', client.contact],
    ['Primary Service', client.service],
    ['Valuation', `BDT ${client.price.toLocaleString()}`],
    ['Pipeline Status', client.status],
  ];

  if (client.followUpDate) data.push(['Scheduled Follow-up', client.followUpDate]);
  if (client.deadline) data.push(['Production Deadline', client.deadline]);
  if (client.reasonNotOrdering) data.push(['Internal Notes', client.reasonNotOrdering]);

  doc.autoTable({
    startY: 45,
    head: [['Attribute', 'Specified Details']],
    body: data,
    theme: 'grid',
    headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 5 },
    columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold', fillColor: [245, 245, 245] } }
  });

  doc.save(`Client_${client.name.replace(/\s+/g, '_')}_Report.pdf`);
};

export const generateAuditPDF = (content: string, dateRange: { from: string, to: string }) => {
  const doc = new jsPDF() as any;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Design Constants
  const brandColor = [124, 58, 237]; // #7C3AED
  const secondaryColor = [30, 30, 30];
  const accentLight = [245, 243, 255];
  
  const drawPageBorder = () => {
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    
    // Brand Accent Line (Left)
    doc.setFillColor(...brandColor);
    doc.rect(10, 10, 1.5, pageHeight - 20, 'F');
  };

  const drawFooter = (pageNumber: number, totalPages: number) => {
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`AN GRAPHIC STUDIO - CONFIDENTIAL AUDIT REPORT`, 15, pageHeight - 15);
    doc.text(`Page ${pageNumber} of ${totalPages}`, pageWidth - 35, pageHeight - 15);
    doc.setDrawColor(240, 240, 240);
    doc.line(15, pageHeight - 20, pageWidth - 15, pageHeight - 20);
  };

  // Initial Page
  drawPageBorder();

  // Corporate Header Banner
  doc.setFillColor(...secondaryColor);
  doc.rect(12, 12, pageWidth - 24, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('CORPORATE AUDIT REPORT', 22, 28);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 180, 180);
  doc.text('OPERATIONAL INTELLIGENCE & PERFORMANCE METRICS', 22, 36);
  
  // Right-aligned Brand Label
  doc.setTextColor(...brandColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('AN GRAPHIC STUDIO', pageWidth - 75, 28);
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('DHAKA HQ OPERATIONS', pageWidth - 75, 34);

  // Summary Table (High-End Look)
  const auditId = `AUD-${Math.floor(100000 + Math.random() * 900000)}`;
  doc.autoTable({
    startY: 55,
    margin: { left: 20 },
    head: [['Dossier Summary', 'Value']],
    body: [
      ['Report Identifier', auditId],
      ['Operational Period', `${dateRange.from} — ${dateRange.to}`],
      ['Security Classification', 'STRICTLY CONFIDENTIAL / PROPRIETARY'],
      ['Audit Methodology', 'Neural AI Pipeline Analysis'],
      ['Timestamp', new Date().toLocaleString()]
    ],
    theme: 'plain',
    styles: { fontSize: 8, cellPadding: 2 },
    columnStyles: { 
      0: { fontStyle: 'bold', textColor: [100, 100, 100], cellWidth: 40 },
      1: { textColor: [50, 50, 50] }
    },
    headStyles: { fontSize: 9, fontStyle: 'bold', textColor: brandColor, cellPadding: { bottom: 4 } }
  });

  // Body Content Preparation
  let currentY = (doc as any).lastAutoTable.finalY + 15;
  doc.setTextColor(...secondaryColor);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  
  // Split content into lines
  const lines = doc.splitTextToSize(content, 170);
  
  lines.forEach((line: string) => {
    // Check for page overflow
    if (currentY > pageHeight - 30) {
      doc.addPage();
      drawPageBorder();
      currentY = 25; // Reset Y for new page
    }

    // Logic for Headings (Bold/Color)
    // Detection: heading usually starts with numbers, dots, or is fully uppercase
    const isHeading = line.match(/^\d+\.|\*\*|#/) || (line.length > 5 && line === line.toUpperCase());
    
    if (isHeading) {
      currentY += 4;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...brandColor);
      doc.setFontSize(12);
      doc.text(line.replace(/\*|#/g, ''), 20, currentY);
      doc.setFontSize(10);
      doc.setTextColor(...secondaryColor);
      doc.setFont('helvetica', 'normal');
      currentY += 8;
    } else {
      // Regular text
      doc.text(line, 20, currentY);
      currentY += 6;
    }
  });

  // Add Verification Seal
  if (currentY < pageHeight - 60) {
    currentY += 15;
    doc.setDrawColor(...brandColor);
    doc.setLineWidth(0.1);
    doc.line(20, currentY, 80, currentY);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('ELECTRONICALLY VERIFIED', 20, currentY + 5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);
    doc.text('AI Audit Officer Certification', 20, currentY + 10);
    
    // Decorative Stamp
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(...accentLight);
    doc.circle(pageWidth - 45, currentY + 10, 20, 'FD');
    doc.setTextColor(...brandColor);
    doc.setFontSize(7);
    doc.text('VERIFIED', pageWidth - 55, currentY + 8);
    doc.text('SYSTEM', pageWidth - 54, currentY + 13);
  }

  // Final Pass: Add Page Numbers & Footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(i, totalPages);
  }

  doc.save(`AGENCY_AUDIT_${new Date().toISOString().split('T')[0]}.pdf`);
};
