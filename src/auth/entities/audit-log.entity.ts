
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { User } from './user.entity';

export enum AuditAction {
    REGISTER = 'REGISTER',
    LOGIN = 'LOGIN',
    LOGIN_FAILED = 'LOGIN_FAILED',
    LOGOUT = 'LOGOUT',
    REFRESH_TOKEN = 'REFRESH_TOKEN',
    EMAIL_VERIFICATION_REQUESTED = 'EMAIL_VERIFICATION_REQUESTED',
    EMAIL_VERIFIED = 'EMAIL_VERIFIED',
    PASSWORD_RESET_REQUESTED = 'PASSWORD_RESET_REQUESTED',
    PASSWORD_RESET_COMPLETED = 'PASSWORD_RESET_COMPLETED',
    PASSWORD_CHANGED = 'PASSWORD_CHANGED',
    OTP_REQUESTED = 'OTP_REQUESTED',
    OTP_VERIFIED = 'OTP_VERIFIED',
    ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
    ACCOUNT_UNLOCKED = 'ACCOUNT_UNLOCKED',
    CREATE = 'CREATE',
    READ = 'READ',
    UPDATE = 'UPDATE',
    DELETE = 'DELETE',
    ACCESS_GRANTED = 'ACCESS_GRANTED',
    ACCESS_DENIED = 'ACCESS_DENIED',
}

@Entity('audit_logs')
@Index('IDX_AUDIT_USER_ID', ['userId'])
@Index('IDX_AUDIT_TARGET_USER_ID', ['targetUserId'])
@Index('IDX_AUDIT_ACTION', ['action'])
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', nullable: true, default: null, })
    userId!: string | null;

    @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL', })
    @JoinColumn({ name: 'userId' })
    user!: User | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    targetUserId!: string | null;

    @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL', })
    @JoinColumn({ name: 'targetUserId' })
    targetUser!: User | null;

    @Column({ type: 'varchar', })
    action!: AuditAction;

    @Column({ type: 'varchar', nullable: true, default: null, })
    reason!: string | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    ipAddress!: string | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    userAgent!: string | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    endpoint!: string | null;

    @Column({ type: 'simple-json', nullable: true, default: null, })
    metadata!: Record<string, unknown> | null;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;
}
