import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    OneToMany,
} from 'typeorm';
import { ProductVariantEntity } from './product-variant.entity';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

@Entity('products')
@Index(['org_id', 'sku'], { unique: true })
export class ProductEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 13 })
    @IsString()
    @IsNotEmpty()
    org_id!: string;

    @Column({ type: 'varchar', length: 100 })
    @IsString()
    @IsNotEmpty()
    sku!: string;

    @Column({ type: 'varchar', length: 200 })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @Column({ type: 'text', nullable: true })
    @IsOptional()
    @IsString()
    description?: string;

    @Column({ type: 'varchar', length: 10, nullable: true })
    @IsOptional()
    @IsString()
    hsn_code?: string;

    @Column({ type: 'varchar', length: 10, nullable: true })
    @IsOptional()
    @IsString()
    sac_code?: string;

    @Column({ type: 'uuid', nullable: true })
    @IsOptional()
    category_id?: string;

    @Column({ type: 'varchar', length: 20, nullable: true })
    @IsOptional()
    @IsString()
    unit?: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    @IsOptional()
    @IsNumber()
    cost_price!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    @IsNotEmpty()
    @IsNumber()
    selling_price!: number;

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    tax_rate!: number;

    @Column({ type: 'boolean', default: true })
    @IsOptional()
    @IsBoolean()
    is_taxable!: boolean;

    @Column({ type: 'boolean', default: true })
    @IsOptional()
    @IsBoolean()
    gst_applicable!: boolean;

    @Column({ type: 'boolean', default: false })
    @IsOptional()
    @IsBoolean()
    has_batch!: boolean;

    @Column({ type: 'boolean', default: false })
    @IsOptional()
    @IsBoolean()
    has_expiry!: boolean;

    @Column({ type: 'int', default: 0 })
    @IsOptional()
    @IsNumber()
    min_stock_level!: number;

    @Column({ type: 'int', nullable: true })
    @IsOptional()
    @IsNumber()
    max_stock_level?: number;

    @Column({ type: 'text', nullable: true })
    @IsOptional()
    @IsString()
    qr_code_data?: string;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    @OneToMany(() => ProductVariantEntity, (variant) => variant.product)
    variants!: ProductVariantEntity[];
}
