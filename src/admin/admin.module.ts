import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailService } from "src/common/emails/email.service";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { User } from "src/auth/entities/user.entity";
import { Role } from "src/auth/entities/role.entity";
import { AuditLog } from "src/auth/entities/audit-log.entity";
import { JwtService } from "@nestjs/jwt";

@Module({
    imports: [
        ConfigModule,
        TypeOrmModule.forFeature([
            User,
            Role,
            AuditLog,
        ])
    ],

    controllers: [AdminController],
    providers: [AdminService, JwtService, EmailService],
    exports: [AdminService]
})

export class AdminModule { }
