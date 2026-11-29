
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

@Entity('otps')
@Index('IDX_OTP_USER_ID', ['userID'])
@Index('IDX_OTP_EXPIRES_AT', ['expiresAt'])
export class OTP {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar' })
    userID!: string;

    @ManyToOne(() => User, {        nullable: false,        onDelete: 'CASCADE',    })
    @JoinColumn({ name: 'userID' })
    user!: User;

    @Column({ type: 'varchar' })
    otp!: string;

    @Column({ type: 'datetime' })
    expiresAt!: Date;

    @Column({        type: 'datetime',        nullable: true,        default: null,    })
    usedAt!: Date | null;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'datetime' })
    updatedAt!: Date;
}
