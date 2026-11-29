
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan, IsNull } from "typeorm";
import { EmailService } from "src/common/emails/email.service";
import { User, AccountStatus } from "./entities/user.entity";
import { RegistationDTO } from "./dto/register.dto";
import { JwtService } from "@nestjs/jwt";
import { Session } from "./entities/session.entity";
import { OTP } from "src/auth/entities/otp.entity";
import { PasswordResetToken } from "src/auth/entities/password-reset-token.entity";
import { AuditLog, AuditAction } from "./entities/audit-log.entity";
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { LoginDTO } from "./dto/login.dto";
import { Role } from "./entities/role.entity";


@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,

        @InjectRepository(Session)
        private readonly sessionRepository: Repository<Session>,

        @InjectRepository(OTP)
        private readonly otpRepository: Repository<OTP>,

        @InjectRepository(PasswordResetToken)
        private readonly passwordResetTokenRepository: Repository<PasswordResetToken>,

        @InjectRepository(AuditLog)
        private readonly auditLogRepository: Repository<AuditLog>,

        private readonly emailService: EmailService,
        private readonly jwtService: JwtService,
    ) { }

    private async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 12);
    }

    private async comparePassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash);
    }

    private genarteToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    private hashtoken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    private genarateOTP(): string {
        return crypto.randomBytes(8).toString('hex');
    }

    private async hashOTP(otp: string): Promise<string> {
        return bcrypt.hash(otp, 12);
    }

    private async createAuditLog(
        userId: string | null,
        action: AuditAction,
        reason: string,
        ipAddress: string,
        userAgent: string,
        endpoint: string,
        metadata: Record<string, unknown> | null = null)
        : Promise<void> {
        const auditLog = this.auditLogRepository.create({
            userId,
            action,
            reason,
            ipAddress,
            userAgent,
            endpoint,
            metadata,
        });

        await this.auditLogRepository.save(auditLog);
    }

    async Registation(
        dto: RegistationDTO,
        ipAddress: string,
        userAgent: string
    ) {
        const email = dto.email.toLowerCase().trim();

        const existingUser = await this.userRepository.findOne(
            { where: { email } }
        );

        if (existingUser) {
            throw new ConflictException("Unable to create account, Already User in the System");
        }

        const role = await this.roleRepository.findOne(
            { where: { role: "GUEST" } }
        );

        if (!role) {
            throw new BadRequestException("Default role is not configured");
        }

        const passwordHash = await this.hashPassword(dto.password);

        const user = this.userRepository.create({
            email,
            passwordHash,
            roleId: role.id,
            accountStatus: AccountStatus.PENDING,
        });

        await this.userRepository.save(user);

        const name = user.email.split("@")[0].replace(/[._-]/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());

        await this.emailService.sendLoginSuccessEmail({
            name,
            email: user.email,
            loginTime: new Date().toLocaleString(),
        });

        await this.createAuditLog(
            user.id, AuditAction.REGISTER,
            "User Registration successfully",
            ipAddress,
            userAgent,
            '/auth/registation',
            {
                email: user.email,
            });

        return {
            success: true,
            message: 'Registration successful'
        };
    }

    async Login(
        dto: LoginDTO,
        ipAddress: string,
        userAgent: string
    ) {
        const normalizedEmail = dto.email.toLowerCase().trim();
        const user = await this.userRepository.findOne({
            where:
                { email: normalizedEmail }
        });

        if (!user) {
            throw new BadRequestException('Invalid email or password');
        }

        const passwordValid = await this.comparePassword(dto.password, user.passwordHash);

        if (!passwordValid) {
            await this.createAuditLog(
                user.id, AuditAction.LOGIN_FAILED,
                "Invalid email or password",
                ipAddress, userAgent,
                '/auth/login',
                {
                    email: user.email,
                    loginTime: new Date().toISOString(),
                });

            throw new BadRequestException('Invalid email or password');
        }

        if (user.accountStatus !== AccountStatus.ACTIVE) {
            await this.createAuditLog(
                user.id,
                AuditAction.LOGIN_FAILED,
                "Account is not active",
                ipAddress,
                userAgent,
                '/auth/login',
                {
                    email: user.email,
                    loginTime: new Date().toISOString(),
                });

            throw new BadRequestException('Your account is not active');
        }

        const role = await this.roleRepository.findOne(
            { where: { id: user.roleId } }
        );

        if (!role) {
            throw new NotFoundException('Role Cannot be Found');
        }

        const userData = {
            id: user.id,
            email: user.email,
            roleId: user.roleId,
            role: role.role,
            accountStatus: user.accountStatus,
        };

        const refreshToken = this.genarteToken();
        const refreshTokenHash = this.hashtoken(refreshToken);

        const session = this.sessionRepository.create({
            userId: user.id,
            refreshTokenHash,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            isActive: true,
            revokedAt: null,
            lastUsedAt: new Date(),
            ipAddress,
            userAgent,
        });

        await this.sessionRepository.save(session);

        const accessToken = await this.jwtService.signAsync({
            sub: user.id,
            sessionId: session.id,
            user: userData,
        });

        await this.userRepository.update(
            user.id,
            { lastLoginAt: new Date(), lastLoginIp: ipAddress }
        );

        const name = user.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

        await this.emailService.sendNotificationEmail(user.email, {
            name,
            title: "Login Success",
            message: "Login Successfull",
            date: new Date().toLocaleString(),
        });

        await this.createAuditLog(
            user.id, AuditAction.LOGIN,
            "Login Successfully",
            ipAddress,
            userAgent,
            '/auth/login',
            {
                email: user.email,
                loginTime: new Date().toISOString(),
            });

        return {
            success: true,
            message: 'Login Successful',
            accessToken,
            refreshToken,
        };
    }

    async refreshToken(
        refreshToken: string,
        ipAddress: string,
        userAgent: string
    ) {
        const refreshTokenHash = this.hashtoken(refreshToken);
        const now = new Date();

        const session = await this.sessionRepository.findOne({
            where: {
                refreshTokenHash,
                isActive: true,
                revokedAt: IsNull(),
                expiresAt: MoreThan(now),
            },
        });

        if (!session) {
            throw new BadRequestException('Invalid or expired refresh token');
        }

        const user = await this.userRepository.findOne(
            {
                where:
                    { id: session.userId }
            }
        );

        if (!user) {
            throw new NotFoundException('User Cannot be Found');
        }

        if (user.accountStatus !== AccountStatus.ACTIVE) {
            throw new BadRequestException('Your account is not active');
        }

        const role = await this.roleRepository.findOne({
            where: { id: user.roleId }
        }
        );

        if (!role) {
            throw new NotFoundException('Role Cannot be Found');
        }

        const userData = {
            id: user.id,
            email: user.email,
            roleId: user.roleId,
            role: role.role,
            accountStatus: user.accountStatus,
        };

        const newRefreshToken = this.genarteToken();
        const newRefreshTokenHash = this.hashtoken(newRefreshToken);

        const updateResult = await this.sessionRepository.createQueryBuilder()
            .update(Session)
            .set({
                refreshTokenHash: newRefreshTokenHash,
                lastUsedAt: now,
                ipAddress,
                userAgent,
            })
            .where("id = :id", { id: session.id })
            .andWhere("refreshTokenHash = :refreshTokenHash", { refreshTokenHash })
            .andWhere("isActive = :isActive", { isActive: true })
            .andWhere("revokedAt IS NULL")
            .andWhere("expiresAt > :now", { now })
            .execute();

        if (!updateResult.affected) {
            throw new BadRequestException('Refresh token has already been used or revoked');
        }

        const accessToken = await this.jwtService.signAsync({
            sub: user.id,
            sessionId: session.id,
            user: userData,
        });

        await this.createAuditLog(
            user.id,
            AuditAction.REFRESH_TOKEN,
            "Access token refreshed successfully",
            ipAddress,
            userAgent,
            '/auth/refresh-token',
            {
                email: user.email,
                refreshTime: new Date().toISOString(),
            });

        return {
            success: true,
            message: 'Token Refreshed Successfully',
            accessToken,
            refreshToken: newRefreshToken,
        };
    }

    async forgetPassword(
        email: string,
        ipAddress: string,
        userAgent: string
    ) {
        const user = await this.userRepository.findOne(
            { where: { email: email.toLowerCase().trim() } }
        );

        if (!user) {
            throw new NotFoundException("The User Cannot be Found, Check your Email Address");
        }

        const findOtpRecord = await this.otpRepository.findOne({
            where: {
                userID: user.id,
                usedAt: IsNull(),
                expiresAt: MoreThan(new Date()),
            },
        });

        if (findOtpRecord) {
            throw new ConflictException("The OTP Already Requested, Wait and Try Again Later");
        }

        const newOtp = this.genarateOTP();
        const hashOtp = await this.hashOTP(newOtp);
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

        const otpRecord = this.otpRepository.create({
            userID: user.id,
            otp: hashOtp,
            expiresAt: otpExpiresAt,
            usedAt: null,
        });

        await this.otpRepository.save(otpRecord);

        const name = user.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

        await this.emailService.sendOtpEmail(user.email, {
            name,
            otp: newOtp,
            expiresIn: "10 minutes",
        });

        await this.createAuditLog(
            user.id,
            AuditAction.PASSWORD_RESET_REQUESTED,
            "Password Reset Requested Success",
            ipAddress,
            userAgent,
            '/auth/forget-password',
            {
                email: user.email,
                refreshTime: new Date().toISOString(),
            });

        return {
            success: true,
            message: "Password reset OTP sent successfully",
        };
    }

    async verifyOTP(
        email: string,
        otp: string,
        ipAddress: string,
        userAgent: string
    ) {
        const user = await this.userRepository.findOne({
            where: { email: email.toLowerCase().trim() },
        });

        if (!user) {
            throw new NotFoundException("The User Cannot be Found");
        }

        const otpRecord = await this.otpRepository.findOne({
            where: {
                userID: user.id,
                usedAt: IsNull(),
                expiresAt: MoreThan(new Date()),
            },
            order: { createdAt: 'DESC' },
        });

        if (!otpRecord) {
            throw new BadRequestException("Invalid or Expired OTP");
        }

        const otpValid = await bcrypt.compare(otp, otpRecord.otp);

        if (!otpValid) {
            throw new BadRequestException("Invalid OTP");
        }

        otpRecord.usedAt = new Date();
        await this.otpRepository.save(otpRecord);

        const resetToken = this.genarteToken();
        const resetTokenHash = this.hashtoken(resetToken);
        const resetTokenExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

        const resetTokenRecord = this.passwordResetTokenRepository.create({
            userID: user.id,
            tokenHash: resetTokenHash,
            expiresAt: resetTokenExpiresAt,
            usedAt: null,
        });

        await this.passwordResetTokenRepository.save(resetTokenRecord);

        await this.createAuditLog(
            user.id, AuditAction.OTP_VERIFIED,
            "Password reset OTP verified successfully",
            ipAddress,
            userAgent,
            '/auth/verify-otp',
            {
                email: user.email,
                verifiedAt: new Date().toISOString(),
            });

        return {
            success: true,
            message: "OTP Verified Successfully",
            resetToken,
            expiresIn: "5 minutes",
        };
    }

    async updatePassword(
        pwdtoken: string,
        password: string,
        ipAddress: string,
        userAgent: string
    ) {
        const resetTokenHash = this.hashtoken(pwdtoken);

        const resetTokenRecord = await this.passwordResetTokenRepository.findOne({
            where: {
                tokenHash: resetTokenHash,
                usedAt: IsNull(),
                expiresAt: MoreThan(new Date()),
            },
        });

        if (!resetTokenRecord) {
            throw new BadRequestException("Invalid or Expired Password Reset Token");
        }

        const user = await this.userRepository.findOne({ where: { id: resetTokenRecord.userID } });

        if (!user) {
            throw new NotFoundException("The User Cannot be Found");
        }

        const passwordHash = await this.hashPassword(password);
        const now = new Date();

        await this.userRepository.manager.transaction(async (manager) => {
            await manager.update(User, user.id, { passwordHash });
            await manager.update(PasswordResetToken, {
                id: resetTokenRecord.id,
                usedAt: IsNull(),
                expiresAt: MoreThan(now),
            }, { usedAt: now });
        });

        await this.createAuditLog(
            user.id,
            AuditAction.PASSWORD_RESET_COMPLETED,
            "Password Updated Successfully",
            ipAddress,
            userAgent,
            '/auth/password-update',
            {
                email: user.email,
                updatedAt: new Date().toISOString(),
            });

        const name = user.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

        await this.emailService.sendNotificationEmail(user.email, {
            name,
            title: "Password Updated Success",
            message: "Password updated Successfull",
            date: new Date().toLocaleString(),
        });

        return {
            success: true,
            message: "Password Updated Successfully",
        };
    }
}
