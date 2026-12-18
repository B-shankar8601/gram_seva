import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Complaint, PublicTrackResult } from '../types';

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function exportComplaintsListPdf(complaints: Complaint[], title = 'Gram Panchayat Seva — Complaint Report') {
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFillColor(11, 36, 71);
  doc.rect(0, 0, 297, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text('GRAM PANCHAYAT SEVA — OFFICIAL COMPLAINT REPORT', 14, 11);
  doc.setFontSize(9);
  doc.text(`Generated on: ${new Date().toLocaleString('en-IN')} | Total Records: ${complaints.length}`, 14, 18);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(title, 14, 32);

  autoTable(doc, {
    startY: 37,
    head: [['Complaint ID', 'Title', 'Category', 'Village', 'Citizen', 'Assigned Staff', 'Status', 'Reported Date']],
    body: complaints.map((c) => [
      c.complaintCode,
      c.title,
      c.category,
      c.villageName,
      c.citizen.fullName,
      c.activeAssignment ? c.activeAssignment.staffName : 'Unassigned',
      c.status,
      formatDate(c.reportedAt),
    ]),
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [21, 128, 61], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  doc.save(`gram-panchayat-complaints-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportSingleComplaintPdf(complaint: Complaint | PublicTrackResult) {
  const doc = new jsPDF();
  const isFull = 'citizen' in complaint;

  doc.setFillColor(11, 36, 71);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text('GRAM PANCHAYAT SEVA', 14, 12);
  doc.setFontSize(10);
  doc.text(`Official Grievance Dossier — ${complaint.complaintCode}`, 14, 20);

  const rows: [string, string][] = [
    ['Complaint ID', complaint.complaintCode],
    ['Title', complaint.title],
    ['Category', complaint.category],
    ['Current Status', complaint.status],
    ['Village', complaint.villageName],
    ['Location Address', complaint.locationAddress || 'Not specified'],
    [
      'GPS Coordinates',
      complaint.latitude && complaint.longitude
        ? `${complaint.latitude.toFixed(6)}, ${complaint.longitude.toFixed(6)}`
        : 'Not captured',
    ],
    ['Reported Date', formatDate(complaint.reportedAt)],
    ['Resolved Date', formatDate(complaint.resolvedAt)],
    ['Citizen Name', isFull ? complaint.citizen.fullName : complaint.citizenName],
  ];

  if (isFull) {
    rows.push(['Citizen Mobile', complaint.citizen.mobileNumber]);
    rows.push(['Assigned Staff', complaint.activeAssignment ? `${complaint.activeAssignment.staffName} (${complaint.activeAssignment.department})` : 'Unassigned']);
  } else {
    rows.push([
      'Assigned Staff',
      complaint.assignedStaffName ? `${complaint.assignedStaffName} (${complaint.assignedStaffDepartment || ''})` : 'Unassigned',
    ]);
  }

  rows.push(['Description', complaint.description]);
  rows.push(['Admin Remarks', complaint.adminRemarks || 'None']);
  rows.push(['Resolution Summary', complaint.resolutionSummary || 'Pending resolution']);

  autoTable(doc, {
    startY: 34,
    head: [['Field', 'Details']],
    body: rows,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [25, 55, 109], textColor: 255 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 48 } },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 160;
  doc.setFontSize(11);
  doc.setTextColor(11, 36, 71);
  doc.text('Status Audit History', 14, finalY + 10);

  autoTable(doc, {
    startY: finalY + 14,
    head: [['Status', 'Remarks', 'Updated By', 'Timestamp']],
    body: complaint.history.map((h) => [
      h.status,
      h.remarks || '-',
      `${h.changedByName} (${h.changedByRole})`,
      formatDate(h.changedAt),
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [21, 128, 61], textColor: 255 },
  });

  doc.save(`${complaint.complaintCode}-details.pdf`);
}
