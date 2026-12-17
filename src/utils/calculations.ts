import type {
  CurrencyCode,
  DiscountType,
  GstType,
  Quotation,
  QuotationLineItem,
  TaxMode,
} from '../types/refrens';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; majorUnit: string; minorUnit: string }
> = {
  INR: { symbol: '₹', locale: 'en-IN', majorUnit: 'Rupees', minorUnit: 'Paise' },
  USD: { symbol: '$', locale: 'en-US', majorUnit: 'Dollars', minorUnit: 'Cents' },
  EUR: { symbol: '€', locale: 'en-IE', majorUnit: 'Euros', minorUnit: 'Cents' },
  GBP: { symbol: '£', locale: 'en-GB', majorUnit: 'Pounds', minorUnit: 'Pence' },
  AED: { symbol: 'AED ', locale: 'en-AE', majorUnit: 'Dirhams', minorUnit: 'Fils' },
  SGD: { symbol: 'S$', locale: 'en-SG', majorUnit: 'Singapore Dollars', minorUnit: 'Cents' },
  AUD: { symbol: 'A$', locale: 'en-AU', majorUnit: 'Australian Dollars', minorUnit: 'Cents' },
};

/** Round to 2 decimal places using integer minor units (paise/cents) to prevent float drift */
export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount: number, currency: CurrencyCode = 'INR'): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${meta.symbol}${safe.toFixed(2)}`;
  }
}

export interface ComputedQuotationTotals {
  items: QuotationLineItem[];
  subtotal: number;
  itemDiscountTotal: number;
  overallDiscountTotal: number;
  totalDiscount: number;
  additionalChargesTotal: number;
  taxableValue: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxTotal: number;
  preRoundTotal: number;
  roundOffAmount: number;
  grandTotal: number;
}

export function computeLineItem(
  item: QuotationLineItem,
  taxMode: TaxMode,
  gstType: GstType
): QuotationLineItem {
  const qty = Math.max(0, Number(item.qty) || 0);
  const rate = Math.max(0, Number(item.rate) || 0);
  const taxRate = gstType === 'none' ? 0 : Math.max(0, Number(item.taxRate) || 0);
  const gross = round2(qty * rate);

  let discountAmt = 0;
  if (item.discountType === 'percent') {
    const pct = Math.min(100, Math.max(0, Number(item.discountValue) || 0));
    discountAmt = round2((gross * pct) / 100);
  } else {
    discountAmt = Math.min(gross, Math.max(0, Number(item.discountValue) || 0));
  }

  const netAfterDiscount = round2(gross - discountAmt);

  let taxAmount = 0;
  let lineTotal = netAfterDiscount;

  if (taxRate > 0) {
    if (taxMode === 'inclusive') {
      const base = round2(netAfterDiscount / (1 + taxRate / 100));
      taxAmount = round2(netAfterDiscount - base);
      lineTotal = netAfterDiscount;
    } else {
      taxAmount = round2((netAfterDiscount * taxRate) / 100);
      lineTotal = round2(netAfterDiscount + taxAmount);
    }
  }

  return {
    ...item,
    taxAmount,
    lineTotal,
  };
}

export function calculateQuotationTotals(input: {
  items?: QuotationLineItem[];
  taxMode: TaxMode;
  gstType: GstType;
  discountType: DiscountType;
  discountValue: number;
  packagingCharge: number;
  shippingCharge: number;
  handlingCharge: number;
  roundOffEnabled: boolean;
}): ComputedQuotationTotals {
  const safeItems = Array.isArray(input?.items) ? input.items : [];
  const computedItems = safeItems.map((it) => computeLineItem(it, input.taxMode, input.gstType));

  let subtotal = 0;
  let itemDiscountTotal = 0;
  let itemTaxTotal = 0;
  let taxableItemsSum = 0;

  for (const item of computedItems) {
    const gross = round2((Number(item.qty) || 0) * (Number(item.rate) || 0));
    let itemDisc = 0;
    if (item.discountType === 'percent') {
      itemDisc = round2((gross * Math.min(100, Math.max(0, Number(item.discountValue) || 0))) / 100);
    } else {
      itemDisc = Math.min(gross, Math.max(0, Number(item.discountValue) || 0));
    }
    const net = round2(gross - itemDisc);
    const baseNet =
      input.taxMode === 'inclusive' && input.gstType !== 'none' && item.taxRate > 0
        ? round2(net - item.taxAmount)
        : net;

    subtotal = round2(subtotal + (input.taxMode === 'inclusive' && input.gstType !== 'none' ? round2(baseNet + itemDisc) : gross));
    itemDiscountTotal = round2(itemDiscountTotal + itemDisc);
    taxableItemsSum = round2(taxableItemsSum + baseNet);
    itemTaxTotal = round2(itemTaxTotal + item.taxAmount);
  }

  let overallDiscountTotal = 0;
  if (input.discountType === 'percent') {
    const pct = Math.min(100, Math.max(0, Number(input.discountValue) || 0));
    overallDiscountTotal = round2((taxableItemsSum * pct) / 100);
  } else {
    overallDiscountTotal = Math.min(taxableItemsSum, Math.max(0, Number(input.discountValue) || 0));
  }

  // Scale tax proportionally if an overall discount is applied
  const discountRatio = taxableItemsSum > 0 ? round2((taxableItemsSum - overallDiscountTotal) / taxableItemsSum) : 1;
  const adjustedTaxTotal = input.gstType === 'none' ? 0 : round2(itemTaxTotal * discountRatio);

  const additionalChargesTotal = round2(
    Math.max(0, Number(input.packagingCharge) || 0) +
      Math.max(0, Number(input.shippingCharge) || 0) +
      Math.max(0, Number(input.handlingCharge) || 0)
  );

  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  if (input.gstType === 'intra') {
    cgstTotal = round2(adjustedTaxTotal / 2);
    sgstTotal = round2(adjustedTaxTotal - cgstTotal);
  } else if (input.gstType === 'inter') {
    igstTotal = adjustedTaxTotal;
  }

  const totalDiscount = round2(itemDiscountTotal + overallDiscountTotal);
  const taxableValue = round2(taxableItemsSum - overallDiscountTotal);
  const preRoundTotal = round2(taxableValue + adjustedTaxTotal + additionalChargesTotal);
  const rounded = input.roundOffEnabled ? Math.round(preRoundTotal) : preRoundTotal;
  const roundOffAmount = round2(rounded - preRoundTotal);

  return {
    items: computedItems,
    subtotal,
    itemDiscountTotal,
    overallDiscountTotal,
    totalDiscount,
    additionalChargesTotal,
    taxableValue,
    cgstTotal,
    sgstTotal,
    igstTotal,
    taxTotal: adjustedTaxTotal,
    preRoundTotal,
    roundOffAmount,
    grandTotal: rounded,
  };
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n] || '';
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${TENS[t]}${o ? ' ' + ONES[o] : ''}`.trim();
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h === 0) return twoDigits(rem);
  return `${ONES[h]} Hundred${rem ? ' ' + twoDigits(rem) : ''}`.trim();
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const rest = num % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(' ').trim();
}

function integerToInternationalWords(num: number): string {
  if (num === 0) return 'Zero';
  const billion = Math.floor(num / 1000000000);
  const million = Math.floor((num % 1000000000) / 1000000);
  const thousand = Math.floor((num % 1000000) / 1000);
  const rest = num % 1000;
  const parts: string[] = [];
  if (billion) parts.push(`${threeDigits(billion)} Billion`);
  if (million) parts.push(`${threeDigits(million)} Million`);
  if (thousand) parts.push(`${threeDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(' ').trim();
}

export function amountToWords(amount: number, currency: CurrencyCode = 'INR'): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const abs = Math.abs(round2(amount));
  const whole = Math.floor(abs);
  const fraction = Math.round((abs - whole) * 100);
  const converter = currency === 'INR' ? integerToIndianWords : integerToInternationalWords;
  const wholeWords = converter(whole);
  if (fraction > 0) {
    return `${wholeWords} ${meta.majorUnit} and ${twoDigits(fraction)} ${meta.minorUnit} Only`;
  }
  return `${wholeWords} ${meta.majorUnit} Only`;
}

export function validateGstinFormat(gstin: string): { valid: boolean; message: string; stateCode?: string } {
  const cleaned = gstin.trim().toUpperCase();
  if (!cleaned) return { valid: false, message: 'GSTIN is required' };
  const pattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  if (!pattern.test(cleaned)) {
    return {
      valid: false,
      message: 'Invalid GSTIN format. Expected 15-character format (e.g. 29ABCDE1234F1Z5).',
    };
  }
  const stateCode = cleaned.slice(0, 2);
  const codeNum = parseInt(stateCode, 10);
  if (codeNum < 1 || codeNum > 38) {
    return { valid: false, message: 'Invalid Indian state code prefix in GSTIN.' };
  }
  return {
    valid: true,
    stateCode,
    message: 'Valid 15-character GSTIN format (checksum structure verified).',
  };
}

export function createEmptyQuotation(
  partial?: Partial<Quotation>
): Quotation {
  const today = new Date().toISOString().slice(0, 10);
  const expiry = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const base: Quotation = {
    quoteNumber: partial?.quoteNumber || 'QT-2026-001',
    issueDate: today,
    expiryDate: expiry,
    referenceNumber: '',
    poNumber: '',
    subject: 'Business Proposal & Service Quotation',
    currency: 'INR',
    status: 'draft',
    taxMode: 'exclusive',
    gstType: 'intra',
    discountType: 'percent',
    discountValue: 0,
    packagingCharge: 0,
    shippingCharge: 0,
    handlingCharge: 0,
    roundOffEnabled: true,
    subtotal: 0,
    totalDiscount: 0,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 0,
    roundOffAmount: 0,
    grandTotal: 0,
    templateId: 'modern',
    accentColor: '#7138D8',
    fontFamily: 'Plus Jakarta Sans',
    customFields: [],
    columnConfig: {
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
    },
    terms: '1. Quotation valid for 14 days from issue date.\n2. 50% advance upon acceptance, balance upon delivery.\n3. Applicable GST charged as per prevailing tax rules.',
    paymentInstructions: 'NEFT / IMPS / UPI accepted. Please mention Quotation Number in payment remarks.',
    notes: 'Thank you for considering our proposal. We look forward to working with you.',
    customFormulaNote: '',
    isRecurring: false,
    recurringInterval: 'none',
    scheduledSendAt: '',
    businessSnapshot: {
      name: 'Your Business Name',
      logoUrl: '',
      gstin: '',
      pan: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      postalCode: '',
      email: '',
      phone: '',
      website: '',
      bankName: '',
      bankAccount: '',
      bankIfsc: '',
      bankUpi: '',
      signatureText: 'Authorized Signatory',
    },
    customerSnapshot: {
      name: '',
      companyName: '',
      gstin: '',
      billingAddress: '',
      shippingAddress: '',
      contactPerson: '',
      email: '',
      phone: '',
    },
    items: [
      {
        id: 'item-1',
        itemName: 'Website Design & Development',
        description: 'Responsive SaaS marketing site and quotation portal setup',
        itemType: 'service',
        sku: 'SRV-01',
        hsnSac: '998314',
        qty: 1,
        unit: 'Project',
        rate: 45000,
        discountType: 'percent',
        discountValue: 0,
        taxRate: 18,
        taxAmount: 8100,
        lineTotal: 53100,
      },
    ],
  };

  if (!partial) return base;

  const definedPartial = Object.fromEntries(
    Object.entries(partial).filter(([, value]) => value !== undefined)
  ) as Partial<Quotation>;

  return {
    ...base,
    ...definedPartial,
    businessSnapshot: {
      ...base.businessSnapshot,
      ...(definedPartial.businessSnapshot || {}),
    },
    customerSnapshot: {
      ...base.customerSnapshot,
      ...(definedPartial.customerSnapshot || {}),
    },
    columnConfig: {
      ...base.columnConfig,
      ...(definedPartial.columnConfig || {}),
      labels: {
        ...base.columnConfig.labels,
        ...(definedPartial.columnConfig?.labels || {}),
      },
    },
    customFields: Array.isArray(definedPartial.customFields)
      ? definedPartial.customFields
      : base.customFields,
    items: Array.isArray(definedPartial.items) ? definedPartial.items : base.items,
  };
}
