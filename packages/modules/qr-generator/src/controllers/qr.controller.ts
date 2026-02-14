import { NextFunction, Request, Response } from 'express';
import { QRService } from '../services/qr.service';
import { Product, Invoice } from '../types/qr.types';

export class QRController {
    constructor(private qrService: QRService) { }

    generateProductQR = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const product = req.body as Product; // Should be validated
            const qrCode = await this.qrService.generateProductQR(product);
            res.json({ qrCode });
        } catch (error) {
            next(error);
        }
    };

    generateInvoiceQR = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const invoice = req.body as Invoice;
            const qrCode = await this.qrService.generateInvoiceQR(invoice);
            res.json({ qrCode });
        } catch (error) {
            next(error);
        }
    };

    bulkGenerate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { products, template } = req.body;
            const pdfBuffer = await this.qrService.bulkGenerateQRs(products, template);

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename=labels.pdf');
            res.send(pdfBuffer);
        } catch (error) {
            next(error);
        }
    };

    getLabelTemplate = (req: Request, res: Response): void => {
        // Could return the TSX content or rendered HTML?
        // Implementation depends on how frontend consumes templates.
        // For now, this is a placeholder if needed.
        res.status(501).json({ error: 'Not implemented' });
    };
}
