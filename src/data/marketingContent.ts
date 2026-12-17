import type { DocumentType } from '../types/refrens';

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  features: string[];
  category: 'primary' | 'extended';
  targetView: 'generator' | 'documents' | 'customers' | 'analytics' | 'settings';
  image: string;
  imageAlt: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'quotation-generator',
    title: 'Quotation Generator',
    summary: 'Create professional quotations with custom pricing, product details, discounts and applicable taxes.',
    features: [
      'Instant quotation creation',
      'Automatic quotation numbering',
      'Custom quotation fields',
      'Professional templates',
      'PDF generation',
      'Online sharing',
    ],
    category: 'primary',
    targetView: 'generator',
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Business finance desk with financial spreadsheets on laptop, organised binders, and documentation',
  },
  {
    id: 'invoice-generator',
    title: 'Invoice Generator',
    summary: 'Generate professional invoices and convert approved quotations into invoices with one click.',
    features: [
      'GST and non-GST invoices',
      'Proforma invoices',
      'Invoice numbering',
      'Payment terms',
      'Invoice history',
    ],
    category: 'primary',
    targetView: 'documents',
    image: '/assets/aistudio/pexels-kindelmedia-7688189_d4e33a74.jpg',
    imageAlt: 'Two professionals reviewing an itemised company invoice with unit prices, tax, and totals',
  },
  {
    id: 'gst-tax-management',
    title: 'GST & Tax Management',
    summary: 'Simplify business tax calculations and compliant tax documentation across Indian states.',
    features: [
      'CGST calculations',
      'SGST calculations',
      'IGST calculations',
      'GSTIN information',
      'HSN/SAC codes',
      'Tax summaries',
    ],
    category: 'primary',
    targetView: 'generator',
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'Close-up of printed tax calculation receipt showing GST percentage and total summary',
  },
  {
    id: 'customer-management',
    title: 'Customer Management',
    summary: 'Maintain organised customer records, billing addresses, GSTINs, and quotation history.',
    features: [
      'Customer profiles',
      'Contact information',
      'Billing details',
      'Customer history',
      'Customer-wise quotations',
    ],
    category: 'primary',
    targetView: 'customers',
    image: '/assets/aistudio/pexels-gustavo-fring-4173195_34012062.jpg',
    imageAlt: 'Business consultant and client reviewing and signing an agreement at a meeting desk',
  },
  {
    id: 'product-service-management',
    title: 'Product & Service Management',
    summary: 'Store reusable SKU catalogs, HSN/SAC codes, units, and default tax slabs for rapid quoting.',
    features: ['SKU & catalog library', 'HSN/SAC defaults', 'Unit pricing rules'],
    category: 'extended',
    targetView: 'customers',
    image: '/assets/aistudio/pexels-cottonbro-4107145_f0afe453.jpg',
    imageAlt: 'Printed product and architectural specification brochure inspected by hands',
  },
  {
    id: 'quotation-tracking',
    title: 'Quotation Tracking',
    summary: 'Know when customers view shared links, collect online approvals, and monitor expiry dates.',
    features: ['Live view tracking', 'Online accept & reject', 'Revision audit trail'],
    category: 'extended',
    targetView: 'generator',
    image: '/assets/aistudio/pexels-pavel-danilyuk-6407760_a25186e6.jpg',
    imageAlt: 'Laptop showing online order and itemised checkout total summary',
  },
  {
    id: 'purchase-order-management',
    title: 'Purchase Order Management',
    summary: 'Issue structured purchase orders, delivery challans, and linked vendor documentation.',
    features: ['Purchase orders', 'Delivery challans', 'Linked references'],
    category: 'extended',
    targetView: 'documents',
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Procurement workspace with binders, financial records, and payment terminal',
  },
  {
    id: 'expense-management',
    title: 'Credit, Debit & Receipts',
    summary: 'Record credit notes, debit notes, and payment receipts alongside issued invoices.',
    features: ['Credit & debit notes', 'Payment receipts', 'Settlement tracking'],
    category: 'extended',
    targetView: 'documents',
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'Printed payment receipt showing cash tendered, change, and tax amount',
  },
  {
    id: 'reports-analytics',
    title: 'Reports & Analytics',
    summary: 'Track quotation conversion rates, monthly pipeline value, and top performing customers.',
    features: ['Conversion rate charts', 'Customer revenue rank', 'AI pipeline insights'],
    category: 'extended',
    targetView: 'analytics',
    image: '/assets/aistudio/pexels-rdne-7948058_a70ee8ba.jpg',
    imageAlt: 'Quarterly sales distribution bar chart, category donut chart, and financial performance sheets',
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration',
    summary: 'Invite team members across multiple business units with clear role-based permissions.',
    features: ['Multi-business profiles', 'Role-based access', 'Activity audit logs'],
    category: 'extended',
    targetView: 'settings',
    image: '/assets/aistudio/pexels-fauxels-3184311_0106e195.jpg',
    imageAlt: 'Team collaborating around a wooden table reviewing profitability and customer service charts',
  },
];

export const WORKFLOW_STEPS = [
  { step: '01', title: 'Register your business', desc: 'Add your company name, logo, GSTIN, PAN, and bank details once.' },
  { step: '02', title: 'Add customer information', desc: 'Select from your client directory or enter billing and shipping info.' },
  { step: '03', title: 'Enter products and services', desc: 'Pick saved catalog items with HSN/SAC codes or add custom rows.' },
  { step: '04', title: 'Calculate prices and taxes', desc: 'Apply item discounts, shipping charges, and CGST/SGST or IGST.' },
  { step: '05', title: 'Generate the quotation', desc: 'Preview live in print-ready A4 layout and download a crisp PDF.' },
  { step: '06', title: 'Share with your customer', desc: 'Send a tracked online quotation link via WhatsApp or Email.' },
  { step: '07', title: 'Receive customer approval', desc: 'Customers accept or request revisions online with instant feedback.' },
  { step: '08', title: 'Convert to an invoice', desc: 'Turn approved quotations into GST invoices or sales orders in one click.' },
];

export interface IndustrySolution {
  id: string;
  industry: string;
  headline: string;
  benefit: string;
  sampleItem: string;
  hsnSac: string;
  image: string;
  imageAlt: string;
}

export const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: 'freelancers',
    industry: 'Freelancers',
    headline: 'Send polished project estimates in under two minutes',
    benefit: 'Look enterprise-ready to clients with branded PDF proposals, milestone payment terms, and instant UPI/bank details.',
    sampleItem: 'Brand Identity & Web Retainer',
    hsnSac: '998314',
    image: '/assets/aistudio/pexels-pavel-danilyuk-6407760_a25186e6.jpg',
    imageAlt: 'Independent professional reviewing itemised online order totals on a laptop',
  },
  {
    id: 'small-businesses',
    industry: 'Small Businesses',
    headline: 'Replace messy spreadsheets with sequential quoting',
    benefit: 'Keep every quote numbered automatically, prevent calculation mistakes, and track pending approvals in one ledger.',
    sampleItem: 'Monthly Supply & Maintenance Package',
    hsnSac: '998719',
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Small business workspace with accounting binders, spreadsheets, and POS terminal',
  },
  {
    id: 'digital-agencies',
    industry: 'Digital Agencies',
    headline: 'Bundle retainers, campaigns, and deliverables cleanly',
    benefit: 'Combine recurring monthly retainers and one-off production line items with custom columns and revision history.',
    sampleItem: 'Performance Marketing & Creative Production',
    hsnSac: '998361',
    image: '/assets/aistudio/pexels-cristian-rojas-7616841_0024e005.jpg',
    imageAlt: 'Digital agency team member reviewing campaign deliverables on smartphone and desktop monitor',
  },
  {
    id: 'consultants',
    industry: 'Consultants',
    headline: 'Structure advisory engagements and SAC tax codes',
    benefit: 'Define clear scope statements, validity windows, and convert signed proposals straight into proforma or tax invoices.',
    sampleItem: 'Financial & Operations Advisory',
    hsnSac: '998311',
    image: '/assets/aistudio/pexels-gustavo-fring-4173195_34012062.jpg',
    imageAlt: 'Advisor and client signing a consulting quotation document across a bright office desk',
  },
  {
    id: 'interior-designers',
    industry: 'Interior Designers',
    headline: 'Present room-wise BOQs, material rates, and GST splits',
    benefit: 'Include detailed item descriptions, packaging and freight charges, and revise versions cleanly as site specs evolve.',
    sampleItem: 'Modular Joinery & Turnkey Fit-Out',
    hsnSac: '998391',
    image: '/assets/aistudio/pexels-cottonbro-4107145_f0afe453.jpg',
    imageAlt: 'Interior design studio reviewing architectural material and specification lookbook',
  },
  {
    id: 'construction',
    industry: 'Construction Companies',
    headline: 'Manage multi-stage contractor quotes and delivery challans',
    benefit: 'Calculate material quantities, labour rates, handling charges, and link purchase orders to client approvals.',
    sampleItem: 'Civil Works & Structural Fabrication',
    hsnSac: '995411',
    image: '/assets/aistudio/pexels-kindelmedia-7688189_d4e33a74.jpg',
    imageAlt: 'Project managers checking line-by-line quantities and project billing on a clipboard',
  },
  {
    id: 'it-software',
    industry: 'IT & Software Companies',
    headline: 'Quote global clients in USD, EUR, GBP, or INR',
    benefit: 'Switch currencies effortlessly, toggle GST-exempt export invoices, and track enterprise approval cycles.',
    sampleItem: 'Cloud Infrastructure & API Integration',
    hsnSac: '998313',
    image: '/assets/aistudio/pexels-fauxels-3184311_0106e195.jpg',
    imageAlt: 'Software product team reviewing customer retention and profitability reports together',
  },
  {
    id: 'manufacturing',
    industry: 'Manufacturing Businesses',
    headline: 'Automate HSN codes, batch discounts, and IGST/CGST',
    benefit: 'Handle SKU-level quotes, packaging and transport fees, sales orders, and dispatch delivery challans from one system.',
    sampleItem: 'Precision CNC Machined Assemblies',
    hsnSac: '848390',
    image: '/assets/aistudio/pexels-rdne-7948058_a70ee8ba.jpg',
    imageAlt: 'Manufacturing sales analytics showing quarterly distribution and product categories',
  },
  {
    id: 'product-sellers',
    industry: 'Product Sellers',
    headline: 'Bulk quote wholesale buyers with tiered discounts',
    benefit: 'Apply item-level or cart-level discounts, round-off totals, and issue payment receipts upon settlement.',
    sampleItem: 'Commercial Electronics Bulk Lot',
    hsnSac: '851762',
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'Detailed tax and total receipt breakdown for wholesale and retail orders',
  },
  {
    id: 'b2b-sales',
    industry: 'B2B Sales Teams',
    headline: 'Track lead stages from inquiry to closed invoice',
    benefit: 'Assign leads to reps, schedule follow-ups, monitor acceptance rates, and query pipeline metrics with AI insights.',
    sampleItem: 'Enterprise Annual Licensing',
    hsnSac: '998314',
    image: '/assets/aistudio/pexels-gustavo-fring-4173195_34012062.jpg',
    imageAlt: 'B2B sales executive closing a signed enterprise quotation agreement',
  },
];

export interface DocumentShowcaseItem {
  id: string;
  docType: DocumentType | 'quotation';
  title: string;
  code: string;
  summary: string;
  featured: boolean;
  keyFields: string[];
  image: string;
  imageAlt: string;
}

export const DOCUMENT_SHOWCASE: DocumentShowcaseItem[] = [
  {
    id: 'quotation',
    docType: 'quotation',
    title: 'Professional Quotation',
    code: 'QT-2026-001',
    summary: 'Itemised price proposal with discounts, CGST/SGST/IGST, validity date, and online approval.',
    featured: true,
    keyFields: ['Sequential Quote #', 'Expiry Window', 'HSN/SAC & Tax Split'],
    image: '/assets/aistudio/pexels-gustavo-fring-4173195_34012062.jpg',
    imageAlt: 'Business client reviewing and approving a formal quotation proposal',
  },
  {
    id: 'gst-invoice',
    docType: 'gst_invoice',
    title: 'GST Invoice',
    code: 'INV-2026-001',
    summary: 'Compliant tax invoice with supplier/buyer GSTIN, place of supply, and amount in words.',
    featured: true,
    keyFields: ['GSTIN & State Code', 'CGST/SGST or IGST', 'Bank & UPI Details'],
    image: '/assets/aistudio/pexels-kindelmedia-7688189_d4e33a74.jpg',
    imageAlt: 'Printed company invoice showing line item description, quantity, unit price, tax, and total',
  },
  {
    id: 'proforma-invoice',
    docType: 'proforma_invoice',
    title: 'Proforma Invoice',
    code: 'PI-2026-001',
    summary: 'Advance payment request document issued before final goods dispatch or service completion.',
    featured: true,
    keyFields: ['Advance Terms', 'Linked Quote Ref', 'Conversion Ready'],
    image: '/assets/aistudio/pexels-pavel-danilyuk-6407760_a25186e6.jpg',
    imageAlt: 'Online order and proforma billing summary displayed on a laptop screen',
  },
  {
    id: 'purchase-order',
    docType: 'purchase_order',
    title: 'Purchase Order',
    code: 'PO-2026-001',
    summary: 'Formal vendor procurement order specifying SKUs, delivery address, and agreed unit rates.',
    featured: true,
    keyFields: ['Vendor Details', 'Shipping Address', 'Authorized Signatory'],
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Accountant desk managing supplier purchase orders, spreadsheets, and billing binders',
  },
  {
    id: 'estimate',
    docType: 'estimate',
    title: 'Estimate',
    code: 'EST-2026-001',
    summary: 'Preliminary cost projection for exploratory client scoping before formal quotation.',
    featured: false,
    keyFields: ['Scope Summary', 'Estimated Tax', 'Notes'],
    image: '/assets/aistudio/pexels-cottonbro-4107145_f0afe453.jpg',
    imageAlt: 'Project specification catalog reviewed before issuing a cost estimate',
  },
  {
    id: 'delivery-challan',
    docType: 'delivery_challan',
    title: 'Delivery Challan',
    code: 'DC-2026-001',
    summary: 'Dispatch and goods movement slip accompanying physical shipments to customer sites.',
    featured: false,
    keyFields: ['Item Quantities', 'Dispatch Date', 'Receiver Sign-off'],
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Dispatch documentation binders and item logs prepared at operations desk',
  },
  {
    id: 'credit-note',
    docType: 'credit_note',
    title: 'Credit Note',
    code: 'CN-2026-001',
    summary: 'Post-invoice tax and value adjustment document for returns or rate revisions.',
    featured: false,
    keyFields: ['Linked Invoice', 'Tax Adjustment', 'Credit Reason'],
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'Tax breakdown receipt used for post-billing credit note reconciliation',
  },
  {
    id: 'debit-note',
    docType: 'debit_note',
    title: 'Debit Note',
    code: 'DN-2026-001',
    summary: 'Supplementary charge or vendor claim record maintaining clean ledger traceability.',
    featured: false,
    keyFields: ['Reference Doc', 'Additional Charge', 'GST Breakdown'],
    image: '/assets/aistudio/pexels-rdne-7948058_a70ee8ba.jpg',
    imageAlt: 'Financial ledger and analytics reviewed with a magnifying glass',
  },
  {
    id: 'sales-order',
    docType: 'sales_order',
    title: 'Sales Order',
    code: 'SO-2026-001',
    summary: 'Confirmed internal fulfillment order generated directly from an accepted quotation.',
    featured: false,
    keyFields: ['PO Reference', 'Fulfillment Specs', 'Customer Approval'],
    image: '/assets/aistudio/pexels-fauxels-3184311_0106e195.jpg',
    imageAlt: 'Operations team aligning on confirmed sales orders and profitability metrics',
  },
  {
    id: 'payment-receipt',
    docType: 'payment_receipt',
    title: 'Payment Receipt',
    code: 'REC-2026-001',
    summary: 'Official settlement acknowledgement issued upon receiving NEFT, UPI, or card payment.',
    featured: false,
    keyFields: ['Amount Received', 'Payment Mode', 'Settlement Date'],
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'Close-up of payment receipt showing cash tendered, total, and tax line',
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    name: 'Karthik Subramanian',
    designation: 'Founder & Principal',
    company: 'Subramanian & Co. Design Studio (Sample Story)',
    avatar: '/src/assets/images/testimonial_founder_one_1797411425025.jpg',
    quote:
      'Before switching to structured online quotations, our team spent hours fixing Excel formulas. Now we build itemised GST quotes in under three minutes and convert approved proposals to invoices immediately.',
    rating: 5,
  },
  {
    name: 'Priya Menon',
    designation: 'Director of Client Operations',
    company: 'Atelier Urban Spaces (Sample Story)',
    avatar: '/src/assets/images/testimonial_founder_two_1797411424104.jpg',
    quote:
      'Having revision history, WhatsApp sharing, and live customer view status in one place cut our follow-up cycle in half. Clients appreciate the clean, readable PDF breakdown.',
    rating: 5,
  },
  {
    name: 'Raghavendra Joshi',
    designation: 'Head of Commercial Sales',
    company: 'Nirmaan Tech Equipments (Sample Story)',
    avatar: '/src/assets/images/testimonial_founder_three_1797411424636.jpg',
    quote:
      'Managing IGST vs CGST/SGST across interstate B2B orders used to cause billing delays. Refrens keeps our HSN codes, customer GSTINs, and sales orders completely aligned.',
    rating: 5,
  },
];

export interface ResourceArticle {
  slug: string;
  title: string;
  category: 'Formats' | 'Templates' | 'Guides';
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
  checklist: string[];
  launchDocType: DocumentType | 'quotation';
  image: string;
  imageAlt: string;
}

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: 'quotation-format',
    title: 'Standard Business Quotation Format',
    category: 'Formats',
    readTime: '4 min read',
    summary: 'Essential sections every B2B quotation must contain: header, validity date, itemised scope, taxes, and terms.',
    sections: [
      {
        heading: 'Core Anatomy of a High-Converting Quotation',
        body: 'A professional quotation removes ambiguity between buyer and seller. Always open with your registered business identity, unique sequential quotation number, issue date, and explicit expiry date so pricing commitments remain time-bound.',
      },
      {
        heading: 'Pricing Transparency & Payment Terms',
        body: 'Separate base rate, unit quantity, item discounts, additional freight or packaging fees, and applicable taxes. Conclude with clear advance milestones and bank/UPI instructions.',
      },
    ],
    checklist: ['Unique Quotation Number', 'Issue & Expiry Dates', 'Itemised Qty/Rate Table', 'Clear Terms & Signatory'],
    launchDocType: 'quotation',
    image: '/assets/aistudio/pexels-gustavo-fring-4173195_34012062.jpg',
    imageAlt: 'Business professionals reviewing a structured quotation format at an office table',
  },
  {
    slug: 'gst-quotation-format',
    title: 'GST Quotation Format (CGST, SGST & IGST)',
    category: 'Formats',
    readTime: '5 min read',
    summary: 'How to structure GSTINs, HSN/SAC codes, and intra-state vs inter-state tax splits on Indian quotations.',
    sections: [
      {
        heading: 'Intra-State vs Inter-State Tax Treatment',
        body: 'When supplier and customer are in the same state, split GST equally into CGST and SGST. For cross-state transactions, apply full IGST. Always show HSN codes for physical goods and SAC codes for services.',
      },
      {
        heading: 'Inclusive vs Exclusive GST Pricing',
        body: 'State clearly whether quoted unit rates are GST-exclusive (tax added on top) or GST-inclusive (tax backed out of the sticker rate) so there are no surprises at invoicing.',
      },
    ],
    checklist: ['Supplier & Buyer GSTIN', '8-digit or 4/6-digit HSN/SAC', 'CGST+SGST or IGST Breakdown', 'Amount in Words'],
    launchDocType: 'quotation',
    image: '/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg',
    imageAlt: 'GST tax calculation line items printed on an official receipt',
  },
  {
    slug: 'quotation-templates',
    title: 'Professional Quotation Templates',
    category: 'Templates',
    readTime: '3 min read',
    summary: 'Choose between Classic Executive, Modern Purple, Minimal Ledger, and Bold Corporate layouts.',
    sections: [
      {
        heading: 'Matching Layout to Client Expectations',
        body: 'Creative agencies and SaaS teams often prefer crisp Modern layouts with subtle brand color accents, while manufacturing and enterprise procurement teams favor structured grid-heavy Classic or Corporate templates.',
      },
    ],
    checklist: ['Custom Brand Accent Color', 'Hide/Rename Table Columns', 'Custom Metadata Fields', 'Print-Ready A4 PDF'],
    launchDocType: 'quotation',
    image: '/assets/aistudio/pexels-cottonbro-4107145_f0afe453.jpg',
    imageAlt: 'Hands flipping through a modern studio quotation and layout catalog',
  },
  {
    slug: 'invoice-format',
    title: 'Tax Invoice Format & Compliance Guide',
    category: 'Formats',
    readTime: '5 min read',
    summary: 'Required fields for GST and non-GST invoices, sequential numbering, and quotation-to-invoice conversion.',
    sections: [
      {
        heading: 'Mandatory GST Invoice Elements',
        body: 'A valid GST tax invoice includes supplier GSTIN, invoice serial number, date of issue, customer billing/shipping address, HSN/SAC summary, taxable value, tax rates, and authorized signature.',
      },
    ],
    checklist: ['Sequential Invoice Number', 'Linked Quotation Reference', 'Payment Due Date', 'Settlement Tracking'],
    launchDocType: 'gst_invoice',
    image: '/assets/aistudio/pexels-kindelmedia-7688189_d4e33a74.jpg',
    imageAlt: 'Two colleagues inspecting a printed company tax invoice with itemised totals',
  },
  {
    slug: 'proforma-invoice-format',
    title: 'Proforma Invoice Format',
    category: 'Formats',
    readTime: '3 min read',
    summary: 'Use proforma invoices to confirm order specifications and collect advance payments prior to final billing.',
    sections: [
      {
        heading: 'When to Issue a Proforma Invoice',
        body: 'Unlike a final tax invoice, a proforma invoice acts as a committed preliminary bill sent after quotation acceptance when buyers need formal documentation to release an advance payment.',
      },
    ],
    checklist: ['Clear Proforma Header', 'Advance Deposit Amount', 'Linked Quote Number', 'Bank / UPI Details'],
    launchDocType: 'proforma_invoice',
    image: '/assets/aistudio/pexels-pavel-danilyuk-6407760_a25186e6.jpg',
    imageAlt: 'Laptop displaying itemised proforma order confirmation and subtotal breakdown',
  },
  {
    slug: 'purchase-order-format',
    title: 'Purchase Order (PO) Format',
    category: 'Formats',
    readTime: '4 min read',
    summary: 'Standardize supplier procurement with clear SKUs, delivery schedules, and authorized PO numbers.',
    sections: [
      {
        heading: 'Controlling Procurement Spend',
        body: 'A structured Purchase Order documents exact quantities, agreed rates, delivery location, and inspection terms so accounts payable can match vendor invoices effortlessly.',
      },
    ],
    checklist: ['Unique PO Number', 'Delivery Address', 'SKU & Unit Rate Table', 'Payment Terms'],
    launchDocType: 'purchase_order',
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Procurement workspace with organised purchase order folders and spreadsheets',
  },
  {
    slug: 'delivery-challan-format',
    title: 'Delivery Challan Format',
    category: 'Formats',
    readTime: '3 min read',
    summary: 'Accompany physical goods dispatches, stock transfers, or partial deliveries with signed challans.',
    sections: [
      {
        heading: 'Tracking Physical Dispatch',
        body: 'Delivery Challans verify item quantities leaving your warehouse—whether for job work, consignment, or staged deliveries against a master sales order.',
      },
    ],
    checklist: ['Challan Number & Date', 'Item & Qty Verification', 'Shipping Destination', 'Receiver Signature'],
    launchDocType: 'delivery_challan',
    image: '/assets/aistudio/pexels-mikhail-nilov-8296972_6ea5051b.jpg',
    imageAlt: 'Operations desk verifying physical shipment documentation and dispatch records',
  },
  {
    slug: 'estimate-format',
    title: 'Project Estimate Format',
    category: 'Formats',
    readTime: '3 min read',
    summary: 'Share non-binding budgetary ranges early in discovery before locking in a formal quotation.',
    sections: [
      {
        heading: 'Estimates vs Formal Quotations',
        body: 'Use Estimates during early discovery calls to align on budget ranges, then promote the agreed scope into a fixed-validity Quotation.',
      },
    ],
    checklist: ['High-Level Scope', 'Approximate Line Costs', 'Assumptions & Exclusions', 'Validity Note'],
    launchDocType: 'estimate',
    image: '/assets/aistudio/pexels-cottonbro-4107145_f0afe453.jpg',
    imageAlt: 'Catalog and project scope brochure used for early budget estimates',
  },
  {
    slug: 'gst-guides',
    title: 'Practical GST Documentation Guide for SMBs',
    category: 'Guides',
    readTime: '6 min read',
    summary: 'Understand GST slabs (0%, 5%, 12%, 18%, 28%), HSN/SAC classification, and credit/debit note workflows.',
    sections: [
      {
        heading: 'Avoiding Common GST Documentation Errors',
        body: 'Verify buyer GSTIN structure before issuing B2B invoices, keep HSN/SAC codes consistent between quotation and invoice, and use Credit Notes rather than deleting finalized invoices.',
      },
    ],
    checklist: ['Verify 15-Char GSTIN', 'Match State Codes for CGST/IGST', 'Preserve Audit Trail', 'Use Credit Notes for Returns'],
    launchDocType: 'gst_invoice',
    image: '/assets/aistudio/pexels-rdne-7948058_a70ee8ba.jpg',
    imageAlt: 'Financial charts, sales distribution reports, and magnifying glass on wooden desk',
  },
  {
    slug: 'quotation-creation-guide',
    title: 'Step-by-Step Quotation Creation Guide',
    category: 'Guides',
    readTime: '4 min read',
    summary: 'How to price services, structure discounts, configure round-offs, and follow up for faster acceptance.',
    sections: [
      {
        heading: 'Best Practices That Increase Win Rates',
        body: 'Include descriptive line explanations, send quotes within 24 hours of discovery, share a direct mobile-friendly link on WhatsApp alongside the PDF, and set polite reminders 3 days before expiry.',
      },
    ],
    checklist: ['Descriptive Line Items', 'Clear Expiry Window', 'Shareable Online Link', 'One-Click Acceptance'],
    launchDocType: 'quotation',
    image: '/assets/aistudio/pexels-cristian-rojas-7616841_0024e005.jpg',
    imageAlt: 'Sharing and following up on business proposals across desktop and mobile devices',
  },
  {
    slug: 'business-documentation-guide',
    title: 'Complete B2B Sales Documentation Lifecycle',
    category: 'Guides',
    readTime: '5 min read',
    summary: 'Connect Leads, Estimates, Quotations, Sales Orders, Delivery Challans, Invoices, and Receipts.',
    sections: [
      {
        heading: 'End-to-End Document Traceability',
        body: 'Keeping every document linked prevents re-typing customer addresses or item rates and gives finance teams a complete audit trail from initial inquiry to final payment receipt.',
      },
    ],
    checklist: ['Lead to Quote', 'Quote to Sales Order', 'Order to GST Invoice', 'Invoice to Payment Receipt'],
    launchDocType: 'sales_order',
    image: '/assets/aistudio/pexels-fauxels-3184311_0106e195.jpg',
    imageAlt: 'Cross-functional team reviewing customer retention, profitability, and sales pipeline charts',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What is an online quotation generator?',
    a: 'An online quotation generator is a web tool that lets businesses create formatted, itemised price proposals with automatic tax, discount, and total calculations and export them as PDFs or shareable links.',
  },
  {
    q: 'How can I create a quotation online?',
    a: 'Click "Create Free Quotation", enter your business and customer details, add your products or services with rates and GST percentages, preview the live A4 layout, and download the PDF or save it to your account.',
  },
  {
    q: 'Can I create quotations for free?',
    a: 'Yes. You can create, calculate, preview, and download PDF quotations immediately for free, and register a free account to save quotations, customers, and items within your plan limits.',
  },
  {
    q: 'Can I add my company logo?',
    a: 'Yes. You can upload your company logo image in the Business Details section or Business Settings, and it appears automatically in the quotation header and generated PDF.',
  },
  {
    q: 'Can I customise quotation templates?',
    a: 'Yes. You can switch between four structured templates, customise your accent color and typography, rename or hide columns, and add custom fields, bank details, and terms.',
  },
  {
    q: 'Can I calculate GST automatically?',
    a: 'Yes. Refrens calculates GST in real time, supporting both GST-exclusive and GST-inclusive pricing as well as intra-state (CGST + SGST) and inter-state (IGST) tax treatment.',
  },
  {
    q: 'Can I add multiple products?',
    a: 'Yes. You can add unlimited line items for both physical products (with SKU and HSN) and services (with SAC), duplicate existing rows, and apply item-level or overall discounts.',
  },
  {
    q: 'Can I share quotations through WhatsApp?',
    a: 'Yes. Every saved quotation generates a dedicated share link that you can open directly in WhatsApp with a pre-formatted summary message, or share via email.',
  },
  {
    q: 'Can I track whether customers view quotations?',
    a: 'Yes. When you mark a quotation as Sent and share the online quotation link, opening the link records a Viewed status update and logs the event in your audit trail.',
  },
  {
    q: 'Can I convert quotations into invoices?',
    a: 'Yes. Approved or saved quotations can be converted with one click into a GST Invoice, Non-GST Invoice, Proforma Invoice, or Sales Order while preserving all customer and line-item data.',
  },
  {
    q: 'Can I manage multiple customers?',
    a: 'Yes. The Customers module lets you store, search, bulk import/export CSVs, add notes, and view customer-wise quotations and invoices.',
  },
  {
    q: 'Can I create quotations in multiple currencies?',
    a: 'Yes. You can issue quotations in INR, USD, EUR, GBP, AED, SGD, and AUD with properly formatted currency symbols and amount-in-words output.',
  },
  {
    q: 'Can I add multiple team members?',
    a: 'Yes. Multi-user collaboration and role-based invitations (Admin, Editor, Viewer) are supported under Team Settings, subject to your active plan limits.',
  },
  {
    q: 'Can I download quotations as PDFs?',
    a: 'Yes. Click Download PDF at any time to generate a clean, print-ready A4 PDF document with all line items, GST splits, bank details, and terms.',
  },
  {
    q: 'Can I manage quotations from mobile devices?',
    a: 'Yes. The marketing site, quotation editor, dashboard tables, and customer share portals are fully responsive across desktop, tablet, and mobile screens.',
  },
];
