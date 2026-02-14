import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { ProductEntity } from './product.entity';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

@Entity('product_variants')
@Index(['product_id', 'variant_name', 'variant_value'], { unique: true })
export class ProductVariantEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid' })
    product_id!: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    @IsOptional()
    @IsString()
    variant_name?: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    @IsOptional()
    @IsString()
    variant_value?: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    @IsOptional()
    @IsString()
    sku?: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    @IsOptional()
    @IsNumber()
    price_adjustment?: number;

    @Column({ type: 'int', nullable: true })
    @IsOptional()
    @IsNumber()
    stock_quantity?: number;

    @ManyToOne(() => ProductEntity, (product) => product.variants, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'product_id' })
    product!: ProductEntity;
}
