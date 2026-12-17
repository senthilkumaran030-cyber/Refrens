export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'AUD';

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'converted'
  | 'archived';

export type DocumentType =
  | 'gst_invoice'
  | 'non_gst_invoice'
  | 'proforma_invoice'
  | 'sales_order'
  | 'purchase_order'
  | 'estimate'
  | 'delivery_challan'
  | 'credit_note'
  | 'debit_note'
  | 'payment_receipt';

export type TaxMode = 'exclusive' | 'inclusive';
export type GstType = 'intra' | 'inter' | 'none';
export type DiscountType = 'percent' | 'fixed';
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'corporate';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'owner' | 'member';
  emailVerified: boolean;
  plan: 'free' | 'premium';
  createdAt: string;
}

export interface BusinessProfile {
  id: number;
  userId: number;
  name: string;
  logoUrl: string;
  gstin: string;
  pan: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  email: string;
  phone: string;
  website: string;
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  bankUpi: string;
  signatureText: string;
  defaultCurrency: CurrencyCode;
  defaultTemplate: TemplateId;
  defaultAccent: string;
  createdAt?: string;
}

export interface Customer {
  id: number;
  businessId: number;
  name: string;
  companyName: string;
  gstin: string;
  billingAddress: string;
  shippingAddress: string;
  contactPerson: string;
  email: string;
  phone: string;
  notes: string;
  gstVerified: boolean;
  gstVerificationSource: string;
  gstVerifiedAt: string | null;
  createdAt: string;
}

export interface Lead {
  id: number;
  businessId: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  value: number;
  assignedTo: string;
  followUpDate: string;
  notes: string;
  createdAt: string;
}

export interface ProductItem {
  id: number;
  businessId: number;
  name: string;
  description: string;
  type: 'product' | 'service';
  sku: string;
  hsnSac: string;
  unit: string;
  rate: number;
  taxRate: number;
  createdAt: string;
}

export interface QuotationLineItem {
  id: string;
  itemName: string;
  description: string;
  itemType: 'product' | 'service';
  sku: string;
  hsnSac: string;
  qty: number;
  unit: string;
  rate: number;
  discountType: DiscountType;
  discountValue: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
}

export interface ColumnConfig {
  showDescription: boolean;
  showSku: boolean;
  showHsn: boolean;
  showDiscount: boolean;
  showTax: boolean;
  labels: {
    item: string;
    hsn: string;
    qty: string;
    rate: string;
    discount: string;
    tax: string;
    total: string;
  };
}

export interface QuotationBusinessSnapshot {
  name: string;
  logoUrl: string;
  gstin: string;
  pan: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  email: string;
  phone: string;
  website: string;
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  bankUpi: string;
  signatureText: string;
}

export interface QuotationCustomerSnapshot {
  name: string;
  companyName: string;
  gstin: string;
  billingAddress: string;
  shippingAddress: string;
  contactPerson: string;
  email: string;
  phone: string;
}

export interface Quotation {
  id?: number;
  businessId?: number;
  customerId?: number | null;
  quoteNumber: string;
  shareToken?: string;
  issueDate: string;
  expiryDate: string;
  referenceNumber: string;
  poNumber: string;
  subject: string;
  currency: CurrencyCode;
  status: QuotationStatus;
  taxMode: TaxMode;
  gstType: GstType;
  discountType: DiscountType;
  discountValue: number;
  packagingCharge: number;
  shippingCharge: number;
  handlingCharge: number;
  roundOffEnabled: boolean;
  subtotal: number;
  totalDiscount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  roundOffAmount: number;
  grandTotal: number;
  templateId: TemplateId;
  accentColor: string;
  fontFamily: 'Plus Jakarta Sans' | 'DM Sans' | 'Georgia';
  customFields: CustomField[];
  columnConfig: ColumnConfig;
  terms: string;
  paymentInstructions: string;
  notes: string;
  customFormulaNote: string;
  isRecurring: boolean;
  recurringInterval: 'none' | 'monthly' | 'quarterly' | 'yearly';
  scheduledSendAt: string;
  customerFeedback?: string;
  revisionCount?: number;
  businessSnapshot: QuotationBusinessSnapshot;
  customerSnapshot: QuotationCustomerSnapshot;
  items: QuotationLineItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BusinessDocument {
  id: number;
  businessId: number;
  sourceQuotationId: number | null;
  customerId: number | null;
  docType: DocumentType;
  docNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  status: 'draft' | 'issued' | 'paid' | 'partially_paid' | 'cancelled';
  subtotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  grandTotal: number;
  items: QuotationLineItem[];
  businessSnapshot: QuotationBusinessSnapshot;
  customerSnapshot: QuotationCustomerSnapshot;
  notes: string;
  terms: string;
  paymentStatus: 'unpaid' | 'paid' | 'partial';
  createdAt: string;
}

export interface TeamMember {
  id: number;
  businessId: number;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'invited' | 'active';
  invitedAt: string;
}

export interface AuditLog {
  id: number;
  businessId: number;
  userId: number | null;
  entityType: string;
  entityId: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface PlatformSettings {
  freePlanQuoteLimit: number;
  freePlanTeamLimit: number;
  freePlanBusinessLimit: number;
  premiumPlanQuoteLimit: number;
  premiumPlanTeamLimit: number;
  enableAiInsights: boolean;
  enableRecurringQuotes: boolean;
}
