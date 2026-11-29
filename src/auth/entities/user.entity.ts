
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
import { Role } from './role.entity';

export enum AccountStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    SUSPENDED = 'SUSPENDED',
    LOCKED = 'LOCKED',
    DISABLED = 'DISABLED',
}

@Entity('users')
@Index('IDX_USERS_ROLE_ID', ['roleId'])
@Index('IDX_USERS_ACCOUNT_STATUS', ['accountStatus'])
@Index('IDX_USERS_LAST_LOGIN', ['lastLoginAt'])
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', unique: true, length: 255, })
    email!: string;

    @Column({ type: 'varchar', nullable: false, })
    passwordHash!: string;

    @Column({ type: 'varchar', })
    roleId!: string;

    @ManyToOne(() => Role, { nullable: false, onDelete: 'RESTRICT', })
    @JoinColumn({ name: 'roleId' })
    role!: Role;

    @Column({ type: 'varchar', default: AccountStatus.PENDING, })
    accountStatus!: AccountStatus;

    @Column({ type: 'datetime', nullable: true, default: null, })
    lastLoginAt!: Date | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    lastLoginIp!: string | null;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}
