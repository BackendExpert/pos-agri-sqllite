import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

export enum LoyaltyStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED',
    DISABLED = 'DISABLED',
}

@Entity('loyalty')
export class Loyalty {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', unique: true })
    mobileNumber!: string;

    @Column({ type: 'varchar' })
    customerName!: string;

    @Column({ type: 'int', default: 0 })
    loyaltyPoints!: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    totalSpent!: number;

    @Column({ type: 'int', default: 0 })
    totalBills!: number;

    @Column({ type: 'varchar', default: LoyaltyStatus.ACTIVE })
    loyaltyStatus!: LoyaltyStatus;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}