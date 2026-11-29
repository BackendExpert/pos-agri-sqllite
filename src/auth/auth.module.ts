
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthService } from "./auth.service";
import { PassportModule } from "@nestjs/passport";
import { User } from "./entities/user.entity";
import { Role } from "./entities/role.entity";
import { AuditLog } from "./entities/audit-log.entity";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./jwt.strategy";
import { EmailService } from "src/common/emails/email.service";
import { Session } from "./entities/session.entity";
import { OTP } from "./entities/otp.entity";
import { PasswordResetToken } from "./entities/password-reset-token.entity";

@Module({
    imports: [
        ConfigModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.getOrThrow<string>('JWT_SECRET'),
                signOptions: { expiresIn: '20days'}
            })
        }),
        TypeOrmModule.forFeature([
            User,
            Role,
            AuditLog,
            Session,
            OTP,
            PasswordResetToken,
        ])
    ],

    controllers: [AuthController],
    providers: [AuthService, JwtStrategy, EmailService],
    exports: [JwtModule, AuthService]
})

export class AuthModule { }
