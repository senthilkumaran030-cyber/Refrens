import React from 'react';
import type { Quotation } from '../../types/refrens';
import { amountToWords, formatMoney } from '../../utils/calculations';

interface QuotationPreviewProps {
  quotation: Quotation;
  titleLabel?: string;
}

export const QuotationPreview: React.FC<QuotationPreviewProps> = ({
  quotation,
  titleLabel = 'QUOTATION',
}) => {
  const accent = quotation.accentColor || '#7138D8';
  const tpl = quotation.templateId || 'modern';
  const fontStyle =
    quotation.fontFamily === 'Georgia'
      ? 'Georgia, serif'
      : quotation.fontFamily === 'DM Sans'
      ? "'DM Sans', sans-serif"
      : "'Plus Jakarta Sans', sans-serif";

  const cols = quotation.columnConfig || {
    showDescription: true,
    showSku: false,
    showHsn: true,
    showDiscount: true,
    showTax: true,
    labels: {
      item: 'Item & Description',
      hsn: 'HSN/SAC',
      qty: 'Qty',
      rate: 'Rate',
      discount: 'Discount',
      tax: 'GST',
      total: 'Amount',
    },
  };

  return (
    <div
      className="mx-auto w-full max-w-[820px] rounded-xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden text-[#111827]"
      style={{ fontFamily: fontStyle }}
    >
      {/* Top template accent header */}
      {tpl === 'corporate' ? (
        <div className="px-8 py-6 text-white" style={{ backgroundColor: accent }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {quotation.businessSnapshot.logoUrl && (
                <img
                  src={quotation.businessSnapshot.logoUrl}
                  alt="Business logo"
                  className="h-12 w-12 rounded-lg bg-white object-contain p-1"
                />
              )}
              <div>
                <h2 className="text-xl font-bold">{quotation.businessSnapshot.name || 'Your Business Name'}</h2>
                <p className="text-xs opacity-90">
                  {[quotation.businessSnapshot.city, quotation.businessSnapshot.state, quotation.businessSnapshot.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold tracking-tight">{titleLabel}</p>
              <p className="font-mono text-xs opacity-90">{quotation.quoteNumber}</p>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="h-2 w-full"
          style={{ backgroundColor: tpl === 'minimal' ? '#111827' : accent }}
        />
      )}

      <div className="p-6 sm:p-8 space-y-6">
        {/* Header block for non-corporate templates */}
        {tpl !== 'corporate' && (
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E7EB] pb-6 sm:flex-row">
            <div className="flex items-start gap-3.5">
              {quotation.businessSnapshot.logoUrl && (
                <img
                  src={quotation.businessSnapshot.logoUrl}
                  alt="Business logo"
                  className="h-14 w-14 rounded-lg border border-[#E5E7EB] object-contain p-1"
                />
              )}
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#111827]">
                  {quotation.businessSnapshot.name || 'Your Business Name'}
                </h2>
                <p className="max-w-xs text-xs leading-relaxed text-[#64748B]">
                  {[
                    quotation.businessSnapshot.address,
                    quotation.businessSnapshot.city,
                    quotation.businessSnapshot.state,
                    quotation.businessSnapshot.postalCode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#64748B]">
                  {quotation.businessSnapshot.gstin && (
                    <span className="font-mono">GSTIN: {quotation.businessSnapshot.gstin}</span>
                  )}
                  {quotation.businessSnapshot.pan && (
                    <span className="font-mono">PAN: {quotation.businessSnapshot.pan}</span>
                  )}
                </div>
                <p className="text-xs text-[#64748B]">
                  {[quotation.businessSnapshot.email, quotation.businessSnapshot.phone].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>

            <div className="sm:text-right space-y-1.5">
              <p
                className="text-2xl font-extrabold tracking-tight"
                style={{ color: tpl === 'minimal' ? '#111827' : accent }}
              >
                {titleLabel}
              </p>
              <div className="space-y-1 text-xs text-[#64748B]">
                <p>
                  <span className="font-semibold text-[#111827]">Number:</span>{' '}
                  <span className="font-mono">{quotation.quoteNumber}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#111827]">Issue Date:</span>{' '}
                  <span className="tabular-nums">{quotation.issueDate}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#111827]">Valid Until:</span>{' '}
                  <span className="tabular-nums">{quotation.expiryDate}</span>
                </p>
                {quotation.referenceNumber && (
                  <p>
                    <span className="font-semibold text-[#111827]">Ref #:</span> {quotation.referenceNumber}
                  </p>
                )}
                {quotation.poNumber && (
                  <p>
                    <span className="font-semibold text-[#111827]">PO #:</span> {quotation.poNumber}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bill To & Subject Grid */}
        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            tpl === 'classic' ? 'border border-[#E5E7EB] rounded-lg p-4' : ''
          }`}
        >
          <div className={tpl === 'modern' ? 'rounded-lg bg-[#F8FAFC] p-4 border border-[#E5E7EB]' : ''}>
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
              Quotation For
            </p>
            <p className="mt-1 text-sm font-bold text-[#111827]">
              {quotation.customerSnapshot.companyName || quotation.customerSnapshot.name || 'Customer Name'}
            </p>
            {quotation.customerSnapshot.name && quotation.customerSnapshot.companyName && (
              <p className="text-xs text-[#64748B]">Attn: {quotation.customerSnapshot.name}</p>
            )}
            {quotation.customerSnapshot.billingAddress && (
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                {quotation.customerSnapshot.billingAddress}
              </p>
            )}
            {quotation.customerSnapshot.gstin && (
              <p className="mt-1 font-mono text-xs text-[#111827]">
                GSTIN: {quotation.customerSnapshot.gstin}
              </p>
            )}
            <p className="mt-0.5 text-xs text-[#64748B]">
              {[quotation.customerSnapshot.email, quotation.customerSnapshot.phone].filter(Boolean).join(' · ')}
            </p>
          </div>

          <div className={tpl === 'modern' ? 'rounded-lg bg-[#F8FAFC] p-4 border border-[#E5E7EB]' : ''}>
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
              Proposal Summary
            </p>
            <p className="mt-1 text-sm font-semibold text-[#111827]">
              {quotation.subject || 'Business Proposal'}
            </p>
            {quotation.customerSnapshot.shippingAddress && (
              <p className="mt-1.5 text-xs text-[#64748B]">
                <span className="font-semibold text-[#111827]">Shipping Address:</span>{' '}
                {quotation.customerSnapshot.shippingAddress}
              </p>
            )}
            <p className="mt-1.5 text-xs text-[#64748B]">
              <span className="font-semibold text-[#111827]">Pricing Mode:</span>{' '}
              {quotation.gstType === 'none'
                ? 'Non-GST'
                : `${quotation.taxMode === 'inclusive' ? 'GST Inclusive' : 'GST Exclusive'} (${
                    quotation.gstType === 'intra' ? 'CGST + SGST' : 'IGST'
                  })`}
            </p>
            {quotation.customFields.map((cf) => (
              <p key={cf.id} className="mt-1 text-xs text-[#64748B]">
                <span className="font-semibold text-[#111827]">{cf.label}:</span> {cf.value}
              </p>
            ))}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className="text-white"
                style={{ backgroundColor: tpl === 'minimal' ? '#111827' : accent }}
              >
                <th className="px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">{cols.labels.item}</th>
                {cols.showSku && <th className="px-3 py-2.5 font-semibold">SKU</th>}
                {cols.showHsn && <th className="px-3 py-2.5 font-semibold">{cols.labels.hsn}</th>}
                <th className="px-3 py-2.5 text-right font-semibold">{cols.labels.qty}</th>
                <th className="px-3 py-2.5 text-right font-semibold">{cols.labels.rate}</th>
                {cols.showDiscount && (
                  <th className="px-3 py-2.5 text-right font-semibold">{cols.labels.discount}</th>
                )}
                {cols.showTax && quotation.gstType !== 'none' && (
                  <th className="px-3 py-2.5 text-right font-semibold">{cols.labels.tax}</th>
                )}
                <th className="px-3 py-2.5 text-right font-semibold">{cols.labels.total}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {quotation.items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-[#F8FAFC]/60' : 'bg-white'}>
                  <td className="px-3 py-3 text-[#64748B] tabular-nums">{idx + 1}</td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-[#111827]">{item.itemName || 'Untitled Item'}</p>
                    {cols.showDescription && item.description && (
                      <p className="mt-0.5 text-[11px] text-[#64748B]">{item.description}</p>
                    )}
                  </td>
                  {cols.showSku && <td className="px-3 py-3 font-mono text-[#64748B]">{item.sku || '-'}</td>}
                  {cols.showHsn && (
                    <td className="px-3 py-3 font-mono text-[#64748B]">{item.hsnSac || '-'}</td>
                  )}
                  <td className="px-3 py-3 text-right tabular-nums text-[#111827]">
                    {item.qty} {item.unit}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-[#111827]">
                    {formatMoney(item.rate, quotation.currency)}
                  </td>
                  {cols.showDiscount && (
                    <td className="px-3 py-3 text-right tabular-nums text-[#64748B]">
                      {item.discountValue > 0
                        ? item.discountType === 'percent'
                          ? `${item.discountValue}%`
                          : formatMoney(item.discountValue, quotation.currency)
                        : '-'}
                    </td>
                  )}
                  {cols.showTax && quotation.gstType !== 'none' && (
                    <td className="px-3 py-3 text-right tabular-nums text-[#64748B]">
                      {item.taxRate}%
                    </td>
                  )}
                  <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#111827]">
                    {formatMoney(item.lineTotal, quotation.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Totals & Bank/Words */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 pt-2">
          <div className="sm:col-span-7 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase text-[#64748B]">Amount in Words</p>
              <p className="mt-1 text-xs font-semibold text-[#111827]">
                {amountToWords(quotation.grandTotal, quotation.currency)}
              </p>
            </div>

            {(quotation.businessSnapshot.bankName || quotation.businessSnapshot.bankUpi) && (
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 text-xs space-y-1">
                <p className="font-bold uppercase text-[11px]" style={{ color: accent }}>
                  Bank & Payment Details
                </p>
                {quotation.businessSnapshot.bankName && (
                  <p>Bank: {quotation.businessSnapshot.bankName}</p>
                )}
                {quotation.businessSnapshot.bankAccount && (
                  <p className="font-mono">A/C No: {quotation.businessSnapshot.bankAccount}</p>
                )}
                {quotation.businessSnapshot.bankIfsc && (
                  <p className="font-mono">IFSC: {quotation.businessSnapshot.bankIfsc}</p>
                )}
                {quotation.businessSnapshot.bankUpi && (
                  <p className="font-mono">UPI ID: {quotation.businessSnapshot.bankUpi}</p>
                )}
              </div>
            )}

            {quotation.customFormulaNote && (
              <p className="text-xs text-[#64748B]">
                <span className="font-semibold text-[#111827]">Formula / Calculation Note:</span>{' '}
                {quotation.customFormulaNote}
              </p>
            )}
          </div>

          <div className="sm:col-span-5 space-y-2 text-xs">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-[#111827]">
                {formatMoney(quotation.subtotal, quotation.currency)}
              </span>
            </div>
            {quotation.totalDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discounts</span>
                <span className="font-mono tabular-nums">
                  -{formatMoney(quotation.totalDiscount, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.packagingCharge > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Packaging Charges</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.packagingCharge, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.shippingCharge > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Shipping Charges</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.shippingCharge, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.handlingCharge > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Handling Charges</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.handlingCharge, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.cgstTotal > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>CGST</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.cgstTotal, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.sgstTotal > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>SGST</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.sgstTotal, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.igstTotal > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>IGST</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatMoney(quotation.igstTotal, quotation.currency)}
                </span>
              </div>
            )}
            {quotation.roundOffAmount !== 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Round Off</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {quotation.roundOffAmount > 0 ? '+' : ''}
                  {formatMoney(quotation.roundOffAmount, quotation.currency)}
                </span>
              </div>
            )}
            <div
              className="mt-2 flex items-center justify-between rounded-lg px-3.5 py-2.5 text-white"
              style={{ backgroundColor: tpl === 'minimal' ? '#111827' : accent }}
            >
              <span className="text-sm font-bold">Grand Total</span>
              <span className="font-mono text-base font-bold tabular-nums">
                {formatMoney(quotation.grandTotal, quotation.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Terms, Notes & Signature */}
        <div className="grid grid-cols-1 gap-6 border-t border-[#E5E7EB] pt-5 sm:grid-cols-12">
          <div className="sm:col-span-8 space-y-3 text-xs text-[#64748B]">
            {quotation.terms && (
              <div>
                <p className="font-bold uppercase text-[11px] text-[#111827]">Terms & Conditions</p>
                <p className="mt-1 whitespace-pre-line leading-relaxed">{quotation.terms}</p>
              </div>
            )}
            {quotation.paymentInstructions && (
              <div>
                <p className="font-bold uppercase text-[11px] text-[#111827]">Payment Instructions</p>
                <p className="mt-1 leading-relaxed">{quotation.paymentInstructions}</p>
              </div>
            )}
            {quotation.notes && (
              <p className="italic">{quotation.notes}</p>
            )}
          </div>
          <div className="sm:col-span-4 flex flex-col items-end justify-end">
            <div className="w-44 border-t border-[#111827] pt-2 text-right">
              <p className="text-xs font-bold text-[#111827]">
                {quotation.businessSnapshot.signatureText || 'Authorized Signatory'}
              </p>
              <p className="text-[11px] text-[#64748B]">
                For {quotation.businessSnapshot.name || 'Business'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
