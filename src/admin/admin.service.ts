import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { AuditAction, AuditLog } from "src/auth/entities/audit-log.entity";
import { Role } from "src/auth/entities/role.entity";
import { AccountStatus, User } from "src/auth/entities/user.entity";
import { EmailService } from "src/common/emails/email.service";
import { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { Repository } from "typeorm";

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,

        @InjectRepository(AuditLog)
        private readonly auditlogRepository: Repository<AuditLog>,

        private readonly emailService: EmailService,
        private readonly jwtServcie: JwtService
    ) { }

    private async createAuditLog(
        userId: string | null,
        targetUser: string | null,
        action: AuditAction,
        reason: string,
        ipAddress: string,
        userAgent: string,
        endpoint: string,
        metadata: Record<string, unknown> | null = null)
        : Promise<void> {
        const auditLog = this.auditlogRepository.create({
            userId,
            action,
            reason,
            ipAddress,
            userAgent,
            endpoint,
            metadata,
        });

        await this.auditlogRepository.save(auditLog);
    }


    async updateUserRole(
        user: AuthenticatedUser,
        userId: string,
        role: string,
        ipAddress: string,
        userAgent: string
    ) {
        if (user.role !== "SUPERADMIN") {
            throw new UnauthorizedException("Cannot be Access")
        }

        const checkuser = await this.userRepository.findOne(
            { where: { id: userId } }
        )

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found")
        }

        const userRole = await this.roleRepository.findOne(
            { where: { role: role } }
        )

        if (!userRole) {
            throw new NotFoundException("The Role cannot be found")
        }

        const updateuserrole = await this.userRepository.update(
            { id: checkuser.id },
            { roleId: userRole.id }
        )

        const name = user.email.split("@")[0].replace(/[._-]/g, " ");

        await this.emailService.sendNotificationEmail(checkuser.email, {
            name,
            title: "Your Account Updated By Admin",
            message: `Update Current role to ${role}`,
            date: new Date().toLocaleString(),
        });


        await this.createAuditLog(
            user.id,
            checkuser.id,
            AuditAction.UPDATE,
            "Account Updated Success",
            ipAddress,
            userAgent,
            '/admin/role-update',
            {
                email: user.email,
            });

        return {
            success: true,
            message: 'User Account Updated Success'
        };
    }

    async updateAccountStatus(
        user: AuthenticatedUser,
        userId: string,
        status: AccountStatus,
        ipAddress: string,
        userAgent: string
    ) {
        if (user.role !== "SUPERADMIN") {
            throw new UnauthorizedException("Cannot be Access")
        }

        const checkuser = await this.userRepository.findOne(
            { where: { id: userId } }
        )

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found")
        }

        const updateuser = await this.userRepository.update(
            { id: checkuser.id },
            { accountStatus: status }
        )

        const name = user.email.split("@")[0].replace(/[._-]/g, " ");

        await this.emailService.sendNotificationEmail(checkuser.email, {
            name,
            title: "Your Account Updated By Admin",
            message: `Update Current Account Status to ${status}`,
            date: new Date().toLocaleString(),
        });


        await this.createAuditLog(
            user.id,
            checkuser.id,
            AuditAction.UPDATE,
            "Account Updated Success",
            ipAddress,
            userAgent,
            '/admin/status-update',
            {
                email: user.email,
            });

        return {
            success: true,
            message: 'User Account Updated Success'
        };
    }


}