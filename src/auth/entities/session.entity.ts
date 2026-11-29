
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
import { User } from './user.entity';

@Entity('sessions')
@Index('IDX_SESSIONS_USER_ID', ['userId'])
@Index('IDX_SESSIONS_EXPIRES_AT', ['expiresAt'])
@Index('IDX_SESSIONS_USER_ACTIVE', ['userId', 'isActive'])
export class Session {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE', })
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column({ type: 'varchar', unique: true, })
    refreshTokenHash!: string;

    @Column({ type: 'datetime' })
    expiresAt!: Date;

    @Column({ type: 'datetime', nullable: true, default: null, })
    revokedAt!: Date | null;

    @Column({ type: 'boolean', default: true, })
    isActive!: boolean;

    @Column({ type: 'datetime', nullable: true, default: null, })
    lastUsedAt!: Date | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    ipAddress!: string | null;

    @Column({ type: 'varchar', nullable: true, default: null, })
    userAgent!: string | null;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}
