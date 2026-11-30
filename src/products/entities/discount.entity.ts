import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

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

@Entity('discounts')
export class Discount {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    discountName!: string;

    @Column({ type: 'text', nullable: true })
    description!: string;

    @Column({ type: 'varchar', default: DiscountType.PERCENTAGE })
    discountType!: DiscountType;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    discountValue!: number;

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