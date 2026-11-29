import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { Category } from './category.entity';

export enum ProductStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    SUSPENDED = 'SUSPENDED',
    LOCKED = 'LOCKED',
    DISABLED = 'DISABLED',
}

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', unique: true })
    productName!: string;

    @Column({ type: 'varchar', unique: true })
    sku!: string;

    @Column({ type: 'varchar', nullable: true })
    barcode!: string;

    @Column({ type: 'text', nullable: true })
    description!: string;

    @Index()
    @Column({ type: 'varchar' })
    categoryId!: string;

    @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'categoryId' })
    category!: Category;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    purchasePrice!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    sellingPrice!: number;

    @Column({ type: 'int', default: 0 })
    stockQuantity!: number;

    @Column({ type: 'varchar', default: 'unit' })
    unit!: string;

    @Column({ type: 'datetime', nullable: true })
    expiryDate!: Date;

    @Column({ type: 'varchar', default: ProductStatus.PENDING })
    productStatus!: ProductStatus;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}