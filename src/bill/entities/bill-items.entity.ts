import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
} from 'typeorm';
import { Bill } from './bill.entity';
import { Product } from 'src/products/entities/product.entity';

@Entity('bill_items')
export class BillItem {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    billId!: string;

    @ManyToOne(() => Bill, (bill) => bill.items, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'billId' })
    bill!: Bill;

    @Column({ type: 'varchar' })
    productId!: string;

    @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'productId' })
    product!: Product;

    @Column({ type: 'int' })
    quantity!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    unitPrice!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    discountAmount!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    totalPrice!: number;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;
}