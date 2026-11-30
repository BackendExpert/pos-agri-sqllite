import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Bill } from './bill.entity';

@Entity('bill-profit')
export class BillProfit {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    billId!: string;

    @ManyToOne(() => Bill, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'billId' })
    bill!: Bill;

    @Column('decimal', { precision: 10, scale: 2 })
    totalRevenue!: number;

    @Column('decimal', { precision: 10, scale: 2 })
    totalCost!: number;

    @Column('decimal', { precision: 10, scale: 2 })
    totalProfit!: number;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}