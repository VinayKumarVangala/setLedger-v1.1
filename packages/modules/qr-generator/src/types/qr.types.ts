export interface Product {
    id: string;
    orgId: string;
    name: string;
    sku?: string;
}

export interface Invoice {
    id: string;
    total: number;
    currency: string;
    paymentLink?: string;
    gstSummary?: {
        taxable: number;
        cgst: number;
        sgst: number;
        igst: number;
    };
}

export interface ProductQRData {
    protocol: 'setledger://';
    type: 'p';
    orgId: string;           // ORG-1a2b3c4d
    productId: string;       // UUID
    sku?: string;
    fallbackUrl: string;     // https://app.setledger.com/p/...
}

export interface InvoiceQRData {
    invoiceId: string;
    total: number;
    currency: string;
    paymentLink: string;
    gstSummary?: {
        taxable: number;
        cgst: number;
        sgst: number;
        igst: number;
    };
}

export type Template = 'thermal58' | 'thermal80' | 'a4sticker';
