import { jsPDF } from 'jspdf';
import type { BusinessDocument, Quotation, QuotationLineItem } from '../types/refrens';
import { amountToWords, CURRENCY_META } from './calculations';

function pdfMoney(amount: number, currency: Quotation['currency']): string {
  const sym = currency === 'INR' ? 'Rs. ' : (CURRENCY_META[currency]?.symbol || `${currency} `);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${sym}${formatted}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [113, 56, 216];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isNaN(r) ? 113 : r, Number.isNaN(g) ? 56 : g, Number.isNaN(b) ? 216 : b];
}

export function generateQuotationPdf(q: Quotation, titleLabel = 'QUOTATION'): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const [ar, ag, ab] = hexToRgb(q.accentColor || '#7138D8');

  // Top accent bar
  doc.setFillColor(ar, ag, ab);
  doc.rect(0, 0, pageWidth, 8, 'F');

  let y = 38;

  // Header left: Business info
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(q.businessSnapshot.name || 'Your Business', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  let bizY = y + 16;
  const bizLines = [
    [q.businessSnapshot.address, q.businessSnapshot.city, q.businessSnapshot.state, q.businessSnapshot.postalCode]
      .filter(Boolean)
      .join(', '),
    q.businessSnapshot.gstin ? `GSTIN: ${q.businessSnapshot.gstin}` : '',
    q.businessSnapshot.pan ? `PAN: ${q.businessSnapshot.pan}` : '',
    [q.businessSnapshot.email, q.businessSnapshot.phone].filter(Boolean).join(' | '),
  ].filter(Boolean);

  for (const line of bizLines) {
    const wrapped = doc.splitTextToSize(line, 270);
    doc.text(wrapped, margin, bizY);
    bizY += wrapped.length * 12;
  }

  // Header right: Document Title & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(ar, ag, ab);
  doc.text(titleLabel, pageWidth - margin, y, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);
  let metaY = y + 18;
  const metaRows = [
    ['Number:', q.quoteNumber],
    ['Issue Date:', q.issueDate],
    ['Valid Until:', q.expiryDate],
    q.referenceNumber ? ['Ref #:', q.referenceNumber] : null,
    q.poNumber ? ['PO #:', q.poNumber] : null,
    ['Status:', q.status.toUpperCase()],
  ].filter(Boolean) as [string, string][];

  for (const [k, v] of metaRows) {
    doc.setFont('helvetica', 'bold');
    doc.text(k, pageWidth - margin - 135, metaY);
    doc.setFont('helvetica', 'normal');
    doc.text(String(v), pageWidth - margin, metaY, { align: 'right' });
    metaY += 13;
  }

  y = Math.max(bizY, metaY) + 16;

  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  // Bill To / Ship To
  const colW = (contentWidth - 20) / 2;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, colW, 82, 4, 4, 'F');
  doc.roundedRect(margin + colW + 20, y, colW, 82, 4, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(ar, ag, ab);
  doc.text('QUOTATION FOR / BILL TO', margin + 10, y + 15);
  doc.text('SUBJECT & SHIPPING DETAILS', margin + colW + 30, y + 15);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 24, 39);
  doc.text(
    q.customerSnapshot.companyName || q.customerSnapshot.name || 'Valued Customer',
    margin + 10,
    y + 30
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  const custLines = [
    q.customerSnapshot.name && q.customerSnapshot.companyName ? `Attn: ${q.customerSnapshot.name}` : '',
    q.customerSnapshot.billingAddress,
    q.customerSnapshot.gstin ? `GSTIN: ${q.customerSnapshot.gstin}` : '',
    [q.customerSnapshot.email, q.customerSnapshot.phone].filter(Boolean).join(' | '),
  ].filter(Boolean);
  let cy = y + 42;
  for (const line of custLines.slice(0, 3)) {
    const wrapped = doc.splitTextToSize(line, colW - 20);
    doc.text(wrapped[0] || '', margin + 10, cy);
    cy += 11;
  }

  const rightLines = [
    q.subject ? `Subject: ${q.subject}` : '',
    q.customerSnapshot.shippingAddress ? `Ship To: ${q.customerSnapshot.shippingAddress}` : '',
    ...q.customFields.slice(0, 2).map((f) => `${f.label}: ${f.value}`),
  ].filter(Boolean);
  let ry = y + 30;
  for (const line of rightLines.slice(0, 4)) {
    const wrapped = doc.splitTextToSize(line, colW - 20);
    doc.text(wrapped[0] || '', margin + colW + 30, ry);
    ry += 12;
  }

  y += 98;

  // Table header
  const drawTableHeader = (topY: number) => {
    doc.setFillColor(ar, ag, ab);
    doc.rect(margin, topY, contentWidth, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('#', margin + 8, topY + 14);
    doc.text(q.columnConfig?.labels?.item || 'Item & Description', margin + 26, topY + 14);
    if (q.columnConfig?.showHsn !== false) {
      doc.text(q.columnConfig?.labels?.hsn || 'HSN/SAC', margin + 235, topY + 14);
    }
    doc.text(q.columnConfig?.labels?.qty || 'Qty', margin + 305, topY + 14, { align: 'right' });
    doc.text(q.columnConfig?.labels?.rate || 'Rate', margin + 375, topY + 14, { align: 'right' });
    doc.text(q.columnConfig?.labels?.tax || 'GST', margin + 432, topY + 14, { align: 'right' });
    doc.text(q.columnConfig?.labels?.total || 'Amount', pageWidth - margin - 8, topY + 14, { align: 'right' });
    return topY + 22;
  };

  y = drawTableHeader(y);

  // Table rows
  q.items.forEach((item: QuotationLineItem, idx: number) => {
    const descLines = q.columnConfig?.showDescription !== false && item.description
      ? doc.splitTextToSize(item.description, 195)
      : [];
    const rowHeight = Math.max(24, 16 + descLines.length * 10);

    if (y + rowHeight > pageHeight - 140) {
      doc.addPage();
      y = 40;
      y = drawTableHeader(y);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(17, 24, 39);
    doc.text(String(idx + 1), margin + 8, y + 14);
    doc.text(doc.splitTextToSize(item.itemName || 'Item', 195)[0] || '', margin + 26, y + 14);

    if (descLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      descLines.slice(0, 2).forEach((dl: string, di: number) => {
        doc.text(dl, margin + 26, y + 25 + di * 10);
      });
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(55, 65, 81);
    if (q.columnConfig?.showHsn !== false) {
      doc.text(item.hsnSac || '-', margin + 235, y + 14);
    }
    doc.text(`${item.qty} ${item.unit || ''}`.trim(), margin + 305, y + 14, { align: 'right' });
    doc.text(pdfMoney(item.rate, q.currency), margin + 375, y + 14, { align: 'right' });
    doc.text(q.gstType === 'none' ? '0%' : `${item.taxRate}%`, margin + 432, y + 14, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 24, 39);
    doc.text(pdfMoney(item.lineTotal, q.currency), pageWidth - margin - 8, y + 14, { align: 'right' });

    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);
    y += rowHeight;
  });

  y += 14;
  if (y > pageHeight - 180) {
    doc.addPage();
    y = 40;
  }

  // Left: Amount in words & Bank details
  const leftSummaryW = 270;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('AMOUNT IN WORDS', margin, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  const wordsWrapped = doc.splitTextToSize(amountToWords(q.grandTotal, q.currency), leftSummaryW);
  doc.text(wordsWrapped, margin, y + 13);

  let leftY = y + 18 + wordsWrapped.length * 11;
  if (q.businessSnapshot.bankName || q.businessSnapshot.bankUpi) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(ar, ag, ab);
    doc.text('BANK & PAYMENT DETAILS', margin, leftY);
    leftY += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(75, 85, 99);
    const bankLines = [
      q.businessSnapshot.bankName ? `Bank: ${q.businessSnapshot.bankName}` : '',
      q.businessSnapshot.bankAccount ? `A/C: ${q.businessSnapshot.bankAccount}` : '',
      q.businessSnapshot.bankIfsc ? `IFSC: ${q.businessSnapshot.bankIfsc}` : '',
      q.businessSnapshot.bankUpi ? `UPI: ${q.businessSnapshot.bankUpi}` : '',
    ].filter(Boolean);
    for (const bl of bankLines) {
      doc.text(bl, margin, leftY);
      leftY += 11;
    }
  }

  // Right: Totals breakdown
  const totalsX = pageWidth - margin - 210;
  let ty = y;
  const totalLines: [string, string, boolean?][] = [
    ['Subtotal', pdfMoney(q.subtotal, q.currency)],
  ];
  if (q.totalDiscount > 0) totalLines.push(['Discounts', `-${pdfMoney(q.totalDiscount, q.currency)}`]);
  if (q.packagingCharge > 0) totalLines.push(['Packaging Charges', pdfMoney(q.packagingCharge, q.currency)]);
  if (q.shippingCharge > 0) totalLines.push(['Shipping Charges', pdfMoney(q.shippingCharge, q.currency)]);
  if (q.handlingCharge > 0) totalLines.push(['Handling Charges', pdfMoney(q.handlingCharge, q.currency)]);
  if (q.cgstTotal > 0) totalLines.push(['CGST', pdfMoney(q.cgstTotal, q.currency)]);
  if (q.sgstTotal > 0) totalLines.push(['SGST', pdfMoney(q.sgstTotal, q.currency)]);
  if (q.igstTotal > 0) totalLines.push(['IGST', pdfMoney(q.igstTotal, q.currency)]);
  if (q.roundOffAmount !== 0) totalLines.push(['Round Off', pdfMoney(q.roundOffAmount, q.currency)]);

  for (const [label, val] of totalLines) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(label, totalsX, ty);
    doc.setTextColor(17, 24, 39);
    doc.text(val, pageWidth - margin, ty, { align: 'right' });
    ty += 14;
  }

  doc.setFillColor(ar, ag, ab);
  doc.roundedRect(totalsX - 8, ty, 218, 26, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('Grand Total', totalsX, ty + 17);
  doc.text(pdfMoney(q.grandTotal, q.currency), pageWidth - margin - 6, ty + 17, { align: 'right' });

  y = Math.max(leftY, ty + 42);
  if (y > pageHeight - 100) {
    doc.addPage();
    y = 40;
  }

  if (q.terms || q.paymentInstructions) {
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 24, 39);
    doc.text('TERMS & CONDITIONS', margin, y);
    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const termsText = [q.terms, q.paymentInstructions].filter(Boolean).join('\n');
    const wrappedTerms = doc.splitTextToSize(termsText, contentWidth - 150);
    doc.text(wrappedTerms.slice(0, 6), margin, y);
  }

  // Signature
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text(q.businessSnapshot.signatureText || 'Authorized Signatory', pageWidth - margin, pageHeight - 42, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated via Refrens · ${q.quoteNumber}`, margin, pageHeight - 42);

  doc.save(`${q.quoteNumber || 'quotation'}.pdf`);
}

export function generateBusinessDocumentPdf(d: BusinessDocument): void {
  const docTitleMap: Record<BusinessDocument['docType'], string> = {
    gst_invoice: 'TAX INVOICE',
    non_gst_invoice: 'INVOICE',
    proforma_invoice: 'PROFORMA INVOICE',
    sales_order: 'SALES ORDER',
    purchase_order: 'PURCHASE ORDER',
    estimate: 'ESTIMATE',
    delivery_challan: 'DELIVERY CHALLAN',
    credit_note: 'CREDIT NOTE',
    debit_note: 'DEBIT NOTE',
    payment_receipt: 'PAYMENT RECEIPT',
  };

  const adapted: Quotation = {
    quoteNumber: d.docNumber,
    issueDate: d.issueDate,
    expiryDate: d.dueDate || d.issueDate,
    referenceNumber: d.sourceQuotationId ? `QT-REF-${d.sourceQuotationId}` : '',
    poNumber: '',
    subject: docTitleMap[d.docType],
    currency: d.currency,
    status: 'accepted',
    taxMode: 'exclusive',
    gstType: d.igstTotal > 0 ? 'inter' : d.cgstTotal > 0 ? 'intra' : 'none',
    discountType: 'fixed',
    discountValue: 0,
    packagingCharge: 0,
    shippingCharge: 0,
    handlingCharge: 0,
    roundOffEnabled: false,
    subtotal: d.subtotal,
    totalDiscount: 0,
    cgstTotal: d.cgstTotal,
    sgstTotal: d.sgstTotal,
    igstTotal: d.igstTotal,
    roundOffAmount: 0,
    grandTotal: d.grandTotal,
    templateId: 'modern',
    accentColor: '#7138D8',
    fontFamily: 'Plus Jakarta Sans',
    customFields: [{ id: 'pay', label: 'Payment Status', value: d.paymentStatus.toUpperCase() }],
    columnConfig: {
      showDescription: true,
      showSku: false,
      showHsn: true,
      showDiscount: false,
      showTax: d.docType !== 'non_gst_invoice',
      labels: {
        item: 'Item & Description',
        hsn: 'HSN/SAC',
        qty: 'Qty',
        rate: 'Rate',
        discount: 'Disc',
        tax: 'GST',
        total: 'Amount',
      },
    },
    terms: d.terms,
    paymentInstructions: '',
    notes: d.notes,
    customFormulaNote: '',
    isRecurring: false,
    recurringInterval: 'none',
    scheduledSendAt: '',
    businessSnapshot: d.businessSnapshot,
    customerSnapshot: d.customerSnapshot,
    items: d.items,
  };

  generateQuotationPdf(adapted, docTitleMap[d.docType]);
}
