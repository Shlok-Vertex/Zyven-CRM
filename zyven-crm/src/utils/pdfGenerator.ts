import { jsPDF } from 'jspdf';
import { Invoice } from '../types';

/**
 * Utility to generate a beautiful, modern client-side PDF document representing an invoice
 */
export const generateInvoicePDF = (invoice: Invoice, recipientSignatureName?: string, issuerSignatureName?: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Visually pleasing color palette aligning with Zyven's style guide
  const colors = {
    primary: '#4f46e5',     // Indigo-600
    primaryLight: '#e0e7ff',// Indigo-100
    dark: '#0f172a',        // Slate-900
    lightBg: '#f8fafc',     // Slate-50
    textMain: '#1e293b',    // Slate-800
    textMuted: '#64748b',   // Slate-500
    border: '#cbd5e1',      // Slate-300
    divider: '#f1f5f9',     // Slate-100
    success: '#10b981',     // Emerald-500
    successBg: '#d1fae5',   // Emerald-100
    warning: '#f59e0b',     // Amber-500
    warningBg: '#fef3c7',   // Amber-100
    danger: '#ef4444',      // Rose-500
    dangerBg: '#fee2e2',    // Rose-100
  };

  // Modern corporate margins
  const m = {
    top: 20,
    bottom: 20,
    left: 20,
    right: 20,
  };

  const w = 210; // A4 standard width (mm)

  // 1. Sleek top decorative gradient bar
  doc.setFillColor(79, 70, 229); // Primary Indigo-600
  doc.rect(0, 0, w, 5, 'F');

  let y = m.top;

  // 2. Main Large Statement Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(colors.dark);
  doc.text('INVOICE LEDGER', m.left, y + 4);

  // 3. Logo Badge Top Right
  doc.setFillColor(15, 23, 42); // Dark slate
  doc.roundedRect(w - m.right - 14, y, 14, 14, 2, 2, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor('#ffffff');
  doc.text('Z', w - m.right - 9.5, y + 9.5);

  y += 18;

  // 4. Sender Information (Zyven Brand)
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(colors.textMain);
  doc.text('Zyven CRM SaaS Inc.', m.left, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted);
  y += 4.5;
  doc.text('100 Premium Pine Avenue, Suite 400', m.left, y);
  y += 4;
  doc.text('San Francisco, CA 94111, USA', m.left, y);
  y += 4;
  doc.text('Tax ID: US-8123049184', m.left, y);

  // 5. Invoice Metadata Block (Right Column)
  let ry = 38;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(colors.primary);
  doc.text(`${invoice.number}`, w - m.right, ry, { align: 'right' });

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textMuted);
  ry += 5;
  doc.text(`Issue Date: ${invoice.issueDate}`, w - m.right, ry, { align: 'right' });
  ry += 4;
  doc.text(`Due Date: ${invoice.dueDate}`, w - m.right, ry, { align: 'right' });

  // Draw sleek horizontal divider line
  y = Math.max(y, ry) + 10;
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.setLineWidth(0.4);
  doc.line(m.left, y, w - m.right, y);

  y += 10;

  // 6. Billing Parties Block
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted);
  doc.text('ISSUED TO / RECIPIENT:', m.left, y);
  doc.text('PAYMENT TERMS & STATUS:', w - m.right, y, { align: 'right' });

  y += 5.5;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(colors.dark);
  doc.text(invoice.clientName, m.left, y);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(colors.primary);
  doc.text(`DUE BY: ${invoice.dueDate}`, w - m.right, y, { align: 'right' });

  y += 4.5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textMain);
  doc.text(invoice.clientCompany, m.left, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted);
  doc.text('Wire Option: Silicon Valley Bank', w - m.right, y, { align: 'right' });

  y += 4;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textMuted);
  doc.text(invoice.clientEmail, m.left, y);

  // Status Badge Block (Right Column)
  let statusColor = colors.warning;
  let statusBg = colors.warningBg;
  if (invoice.status === 'paid') {
    statusColor = colors.success;
    statusBg = colors.successBg;
  } else if (invoice.status === 'overdue') {
    statusColor = colors.danger;
    statusBg = colors.dangerBg;
  }

  const badgeW = 22;
  const badgeH = 5;
  const badgeX = w - m.right - badgeW;
  const badgeY = y + 1;
  doc.setFillColor(statusBg);
  doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 1, 1, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(statusColor);
  doc.text(invoice.status.toUpperCase(), badgeX + badgeW / 2, badgeY + 3.6, { align: 'center' });

  y += 18;

  // 7. Statement Table Headers
  doc.setFillColor(248, 250, 252); // Slate-50 background for headers
  doc.rect(m.left, y, w - m.right - m.left, 8, 'F');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted);
  doc.text('SERVICES DESCRIPTION', m.left + 3, y + 5.5);
  doc.text('QTY / HOURS', m.left + 95, y + 5.5, { align: 'right' });
  doc.text('BILLING RATE', m.left + 130, y + 5.5, { align: 'right' });
  doc.text('SUBTOTAL', w - m.right - 3, y + 5.5, { align: 'right' });

  y += 8;

  // Let's populate the line items
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textMain);

  if (invoice.items && invoice.items.length > 0) {
    invoice.items.forEach((item) => {
      // Light border gridlines
      doc.setDrawColor(241, 245, 249); 
      doc.setLineWidth(0.3);
      doc.line(m.left, y, w - m.right, y);

      y += 8;
      doc.setFont('Helvetica', 'normal');
      doc.text(item.description, m.left + 3, y - 2.5);
      doc.text(String(item.quantity), m.left + 95, y - 2.5, { align: 'right' });
      doc.text(`$${item.rate.toLocaleString()}`, m.left + 130, y - 2.5, { align: 'right' });
      
      doc.setFont('Helvetica', 'bold');
      doc.text(`$${item.amount.toLocaleString()}`, w - m.right - 3, y - 2.5, { align: 'right' });
    });
  } else {
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(m.left, y, w - m.right, y);

    y += 8;
    doc.text('No billable itemized items linked.', m.left + 3, y - 2.5);
    doc.text('—', m.left + 95, y - 2.5, { align: 'right' });
    doc.text('—', m.left + 130, y - 2.5, { align: 'right' });
    
    doc.setFont('Helvetica', 'bold');
    doc.text(`$${invoice.total.toLocaleString()}`, w - m.right - 3, y - 2.5, { align: 'right' });
  }

  // End of items border line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(m.left, y, w - m.right, y);

  y += 10;

  // 8. Calculations Summary
  const sumLabelColX = w - m.right - 45;
  const sumValColX = w - m.right - 3;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted);

  // Subtotal
  doc.text('Subtotal Allocation:', sumLabelColX, y);
  doc.text(`$${invoice.total.toLocaleString()}`, sumValColX, y, { align: 'right' });

  y += 4.5;
  // Tax (10%)
  doc.text('State Tax Surcharge (10%):', sumLabelColX, y);
  const tax = invoice.total * 0.1;
  doc.text(`$${tax.toLocaleString()}`, sumValColX, y, { align: 'right' });

  y += 4.5;
  // Fee offset
  doc.text('Authorized Fee Offset:', sumLabelColX, y);
  doc.text('$0.00', sumValColX, y, { align: 'right' });

  y += 7;

  // Beautifully highlighted final total box
  doc.setFillColor(243, 244, 246); // Light slate-100 bg
  doc.setDrawColor(209, 213, 219); // Grey border
  doc.roundedRect(sumLabelColX - 3, y - 4, 52, 7.5, 0.8, 0.8, 'FD');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(colors.primary);
  doc.text('TOTAL DUE USD:', sumLabelColX, y + 1.2);
  const finalTotal = invoice.total * 1.1;
  doc.text(`$${finalTotal.toLocaleString()}`, sumValColX, y + 1.2, { align: 'right' });

  // 8.5 Beautiful Signature Area
  const sigY = y + 8;
  doc.setDrawColor(203, 213, 225); // Slate-300
  doc.setLineWidth(0.35);

  // Left side signature line: Web/Client Representative
  doc.line(m.left + 5, sigY + 12, m.left + 65, sigY + 12);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(colors.textMuted);
  doc.text('Authorized Recipient Signee', m.left + 5, sigY + 15.5);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Client Representative', m.left + 5, sigY + 19);

  // Right side signature line: Issuer Authorized Partner
  doc.line(w - m.right - 65, sigY + 12, w - m.right - 5, sigY + 12);
  doc.setFont('Helvetica', 'bold');
  doc.text('Authorized Issuer Representative', w - m.right - 65, sigY + 15.5);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Digital Signature (Zyven Platform)', w - m.right - 65, sigY + 19);

  // Render Recipient signature in words if provided
  if (recipientSignatureName && recipientSignatureName.trim().length > 0) {
    doc.setFont('Times', 'italic');
    doc.setFontSize(14);
    doc.setTextColor(colors.primary);
    doc.text(recipientSignatureName.trim(), m.left + 8, sigY + 8);
  } else {
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(colors.textMuted);
    doc.text('(unsigned on receipt)', m.left + 8, sigY + 8);
  }

  // Render Issuer signature in words if provided, otherwise render the system digital seal fallback
  if (issuerSignatureName && issuerSignatureName.trim().length > 0) {
    doc.setFont('Times', 'italic');
    doc.setFontSize(14);
    doc.setTextColor(colors.primary);
    doc.text(issuerSignatureName.trim(), w - m.right - 58, sigY + 8);
  } else {
    // Beautiful default fallback digital authentication stamp
    doc.setFont('Courier-Oblique', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(colors.primary);
    doc.text('✓ Digitally Authenticated', w - m.right - 55, sigY + 6);
    doc.setFont('Courier', 'normal');
    doc.setFontSize(5.5);
    doc.setTextColor(colors.textMuted);
    doc.text('Secure Electronic Ledger Stamp', w - m.right - 55, sigY + 9.2);
  }

  y = sigY + 28;

  // 9. Compliance Warning Footer
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(colors.textMuted);
  doc.text('Compliance Note: Payment of this financial ledger is governed by standard B2B commercial covenants.', m.left, y);
  y += 4;
  doc.text('Any questions, wire disputes, or corporate claims should be routed to billing@zyven.global.', m.left, y);

  // 10. Automatically triggers the download file dialogue
  doc.save(`${invoice.number}_Statement.pdf`);
};
