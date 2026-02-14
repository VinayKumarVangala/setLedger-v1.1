import { NextFunction, Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { Readable } from 'stream';

export class ProductController {
    constructor(private productService: ProductService) { }

    list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Need orgId from auth context, assuming req['user'] or params
            const orgId = req.query.orgId as string;
            const filter = {
                categoryId: req.query.categoryId as string,
                search: req.query.search as string
            };
            const products = await this.productService.findAll(orgId, filter);
            res.json(products);
        } catch (error) {
            next(error);
        }
    };

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const product = await this.productService.create(req.body);
            res.status(201).json(product);
        } catch (error) {
            next(error);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const updates = req.body;
            const product = await this.productService.update(id, updates);
            res.json(product);
        } catch (error) {
            next(error);
        }
    };

    getGstDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = req.params.id as string;
            const product = await this.productService.findOne(id);
            if (!product) {
                res.status(404).json({ error: 'Product not found' });
                return;
            }
            const details = this.productService.getGstDetails(product);
            res.json(details);
        } catch (error) {
            next(error);
        }
    };

    import = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Updated type handling for file upload. Assuming multer is used and file is available in req.file.buffer
            const file = (req as any).file;
            const orgId = req.body.orgId; // or context

            if (!file) {
                res.status(400).json({ error: 'No file uploaded' });
                return;
            }

            const stream = Readable.from(file.buffer);
            const result = await this.productService.importFromCsv(orgId, stream);
            res.json(result);
        } catch (error) {
            next(error);
        }
    };

    export = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const orgId = req.query.orgId as string;
            const csvData = await this.productService.exportToCsv(orgId);

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
            res.send(csvData);
        } catch (error) {
            next(error);
        }
    };
}
