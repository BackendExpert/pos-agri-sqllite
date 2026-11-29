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
import { Product } from './product.entity';
import { Category } from './category.entity';

export enum DiscountType {
    PERCENTAGE = 'PERCENTAGE',
    FIXED = 'FIXED',
}

export enum DiscountStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    EXPIRED = 'EXPIRED',
    DISABLED = 'DISABLED',
}

export enum DiscountTarget {
    PRODUCT = 'PRODUCT',
    CATEGORY = 'CATEGORY',
    ALL_PRODUCTS = 'ALL_PRODUCTS',
}

@Entity('discounts')
export class Discount {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    discountName!: string;

    @Column({ type: 'text', nullable: true })
    description!: string;

    @Column({ type: 'varchar', default: DiscountTarget.PRODUCT })
    discountTarget!: DiscountTarget;

    @Column({ type: 'varchar', default: DiscountType.PERCENTAGE })
    discountType!: DiscountType;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    discountValue!: number;

    @Index()
    @Column({ type: 'varchar', nullable: true })
    productId!: string | null;

    @ManyToOne(() => Product, { nullable: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'productId' })
    product!: Product | null;

    @Index()
    @Column({ type: 'varchar', nullable: true })
    categoryId!: string | null;

    @ManyToOne(() => Category, { nullable: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'categoryId' })
    category!: Category | null;

    @Column({ type: 'datetime' })
    startDate!: Date;

    @Column({ type: 'datetime' })
    endDate!: Date;

    @Column({ type: 'varchar', default: DiscountStatus.PENDING })
    discountStatus!: DiscountStatus;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}