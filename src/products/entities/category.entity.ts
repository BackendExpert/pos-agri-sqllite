import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';

export enum CategoryStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    LOCKED = 'LOCKED',
    DISABLED = 'DISABLED',
}

@Entity('category')
export class Category {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    categoryName!: string;

    @Column({ type: 'varchar', default: CategoryStatus.PENDING })
    categoryStatus!: CategoryStatus;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}