import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { BillItem } from './bill-items.entity';

export enum BillStatus {
    PENDING = 'PENDING',
    PAID = 'PAID',
    PARTIALLY_PAID = 'PARTIALLY_PAID',
    CANCELLED = 'CANCELLED',
    REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
    CASH = 'CASH',
    CREDIT_CARD = 'CREDIT_CARD',
    DEBIT_CARD = 'DEBIT_CARD',
    BANK_TRANSFER = 'BANK_TRANSFER',
    BANK_DEPOSIT = 'BANK_DEPOSIT',
    CHEQUE = 'CHEQUE',
    QR_PAYMENT = 'QR_PAYMENT',
    LANKA_QR = 'LANKA_QR',
    MOBILE_WALLET = 'MOBILE_WALLET',
    ONLINE_PAYMENT = 'ONLINE_PAYMENT',
    GIFT_CARD = 'GIFT_CARD',
    STORE_CREDIT = 'STORE_CREDIT',
    OTHER = 'OTHER',
}

@Entity('bills')
export class Bill {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', unique: true })
    billNumber!: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    subTotal!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    discountAmount!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    taxAmount!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    totalAmount!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    paidAmount!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    balanceAmount!: number;

    @Column({ type: 'varchar', default: PaymentMethod.CASH })
    paymentMethod!: PaymentMethod;

    @Column({ type: 'varchar', default: BillStatus.PENDING })
    billStatus!: BillStatus;

    @OneToMany(() => BillItem, (billItem) => billItem.bill, { cascade: true })
    items!: BillItem[];

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}