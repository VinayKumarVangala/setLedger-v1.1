import * as QRCode from 'qrcode';
import PDFDocument from 'pdfkit';
import { Product, Invoice, ProductQRData, InvoiceQRData, Template } from '../types/qr.types';

export class QRService {
    async generateProductQR(product: Product): Promise<string> {
        const qrData: ProductQRData = {
            protocol: 'setledger://',
            type: 'p',
            orgId: product.orgId,
            productId: product.id,
            sku: product.sku,
            fallbackUrl: `https://app.setledger.com/p/${product.id}`
        };
        // We typically serialize this object to JSON for the QR content?
        // Or a specific string format? The prompt implies "setledger://" as protocol.
        // A JSON string might be too long for some QRs. Let's use JSON for flexibility as per typical usage unless specified otherwise.
        // Actually, the structure suggests a URL-like format `setledger://...` or just using the JSON as the content.
        // Given constraints "Include both setledger:// and https:// URLs", usually implies the QR *contains* a URL that can be intercepted.
        // But `ProductQRData` has `protocol` field. This looks like a JSON payload structure.
        // I will stringify the JSON.
        return QRCode.toDataURL(JSON.stringify(qrData));
    }

    async generateProductQRBuffer(product: Product): Promise<Buffer> {
        const qrData: ProductQRData = {
            protocol: 'setledger://',
            type: 'p',
            orgId: product.orgId,
            productId: product.id,
            sku: product.sku,
            fallbackUrl: `https://app.setledger.com/p/${product.id}`
        };
        return QRCode.toBuffer(JSON.stringify(qrData));
    }

    async generateInvoiceQR(invoice: Invoice): Promise<string> {
        // For invoice, maybe we just encode the payment link or a deep link?
        // The structure implies we encode the data object.
        const qrData: InvoiceQRData = {
            invoiceId: invoice.id,
            total: invoice.total,
            currency: invoice.currency,
            paymentLink: invoice.paymentLink || '',
            gstSummary: invoice.gstSummary
        };
        return QRCode.toDataURL(JSON.stringify(qrData));
    }

    parseQRData(qrString: string): ProductQRData | InvoiceQRData | null {
        try {
            const data = JSON.parse(qrString);
            if (data.type === 'p' && data.protocol === 'setledger://') {
                return data as ProductQRData;
            }
            if (data.invoiceId) {
                return data as InvoiceQRData;
            }
            return null;
        } catch (e) {
            return null;
        }
    }

    async bulkGenerateQRs(products: Product[], template: Template): Promise<Buffer> {
        return new Promise(async (resolve, reject) => {
            const doc = new PDFDocument({ size: 'A4', margin: 30 }); // Default A4
            const buffers: Buffer[] = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => resolve(Buffer.concat(buffers)));
            doc.on('error', reject);

            // Simple layout logic based on template
            // Implements a basic grid for stickers
            const stickerWidth = 150;
            const stickerHeight = 150;
            const accessX = 30; // start X
            const accessY = 30; // start Y
            let currentX = accessX;
            let currentY = accessY;

            for (const product of products) {
                const qrBuffer = await this.generateProductQRBuffer(product);

                // Check if we need a new page
                if (currentY + stickerHeight > doc.page.height - 30) {
                    doc.addPage();
                    currentY = 30;
                    currentX = 30;
                }

                doc.image(qrBuffer, currentX, currentY, { width: 100, height: 100 });
                doc.fontSize(10).text(product.name, currentX, currentY + 110, { width: 100, align: 'center' });

                // Move current position
                currentX += stickerWidth;
                if (currentX + stickerWidth > doc.page.width - 30) {
                    currentX = 30;
                    currentY += stickerHeight;
                }
            }

            doc.end();
        });
    }
}
