import { Repository, In, Like } from 'typeorm';
import { ProductEntity } from '../entities/product.entity';
import { ProductVariantEntity } from '../entities/product-variant.entity';
import { GstService } from './gst.service';
const csv = require('csv-parser');
import * as ExcelJS from 'exceljs';
import { Readable } from 'stream';

// Placeholder interfaces for service inputs
interface CreateProductDto {
    org_id: string;
    sku: string;
    name: string;
    description?: string;
    hsn_code?: string;
    sac_code?: string;
    selling_price: number;
    cost_price?: number;
    tax_rate?: number;
    variants?: any[];
}

interface ProductFilter {
    categoryId?: string;
    search?: string;
    hasLowStock?: boolean;
}

export class ProductService {
    constructor(
        private productRepo: Repository<ProductEntity>,
        private variantRepo: Repository<ProductVariantEntity>,
        private gstService: GstService
    ) { }

    async create(dto: CreateProductDto): Promise<ProductEntity> {
        // Validation logic
        if (dto.hsn_code && !this.gstService.validateHsn(dto.hsn_code)) {
            throw new Error(`Invalid HSN Code: ${dto.hsn_code}`);
        }
        if (dto.sac_code && !this.gstService.validateSac(dto.sac_code)) {
            throw new Error(`Invalid SAC Code: ${dto.sac_code}`);
        }

        const existing = await this.productRepo.findOne({ where: { org_id: dto.org_id, sku: dto.sku } });
        if (existing) {
            throw new Error(`Product with SKU ${dto.sku} already exists in this organization`);
        }

        const product = this.productRepo.create(dto);
        const savedProduct = await this.productRepo.save(product);

        if (dto.variants && dto.variants.length > 0) {
            const variantObjects = dto.variants.map((v: any) => ({ ...v, product_id: savedProduct.id }));
            const variants = this.variantRepo.create(variantObjects);
            await this.variantRepo.save(variants);
            savedProduct.variants = variants;
        }

        return savedProduct;
    }

    async findAll(orgId: string, filter: ProductFilter): Promise<ProductEntity[]> {
        const where: any = { org_id: orgId };

        if (filter.categoryId) {
            where.category_id = filter.categoryId;
        }
        if (filter.search) {
            where.name = Like(`%${filter.search}%`);
        }
        // Low stock logic would ideally filter by min_stock_level > current_stock (if we tracked quantity on main entity or joined variants)
        // Assuming min_stock_level is on product and we check against some inventory count (external or variant sum).
        // Skipping complex low stock query for now as 'stock_quantity' is on variant or external inventory table in full system.

        return this.productRepo.find({ where, relations: ['variants'] });
    }

    async findOne(id: string): Promise<ProductEntity | null> {
        return this.productRepo.findOne({ where: { id }, relations: ['variants'] });
    }

    async update(id: string, updates: Partial<ProductEntity>): Promise<ProductEntity> {
        await this.productRepo.update(id, updates);
        const updated = await this.findOne(id);
        if (!updated) throw new Error('Product not found');
        return updated;
    }

    async importFromCsv(orgId: string, stream: Readable): Promise<{ success: number; errors: string[] }> {
        const results: any[] = [];
        const errors: string[] = [];
        let successCount = 0;

        return new Promise((resolve, reject) => {
            stream
                .pipe(csv())
                .on('data', (data: any) => results.push(data))
                .on('end', async () => {
                    for (const row of results) {
                        try {
                            // Map row to DTO
                            const dto: CreateProductDto = {
                                org_id: orgId,
                                sku: row.sku,
                                name: row.name,
                                description: row.description,
                                selling_price: parseFloat(row.selling_price),
                                cost_price: row.cost_price ? parseFloat(row.cost_price) : 0,
                                hsn_code: row.hsn_code,
                                tax_rate: row.tax_rate ? parseFloat(row.tax_rate) : 0
                            };
                            await this.create(dto);
                            successCount++;
                        } catch (err: any) {
                            errors.push(`Row SKU ${row.sku}: ${err.message}`);
                        }
                    }
                    resolve({ success: successCount, errors });
                })
                .on('error', (err: any) => reject(err));
        });
    }

    async exportToCsv(orgId: string): Promise<string> {
        const products = await this.productRepo.find({ where: { org_id: orgId } });
        const fields = ['sku', 'name', 'description', 'selling_price', 'cost_price', 'hsn_code', 'tax_rate'];
        const header = fields.join(',') + '\n';
        const rows = products.map(p => {
            return fields.map(field => {
                const val = (p as any)[field];
                // Escape quotes/commas
                return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
            }).join(',');
        }).join('\n');

        return header + rows;
    }

    getGstDetails(product: ProductEntity): any {
        return {
            hsn: product.hsn_code,
            sac: product.sac_code,
            taxRate: product.tax_rate,
            isTaxable: product.is_taxable,
            gstApplicable: product.gst_applicable
        };
    }
}
