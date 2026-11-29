
import { Body, Controller, Post, Req } from "@nestjs/common";
import { AuthService } from "./auth.service";
import type { Request } from "express";
import { RegistationDTO } from "./dto/register.dto";
import { LoginDTO } from "./dto/login.dto";
import { getClientIp } from "src/common/utils/location.util";

@Controller('api/v1/auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) { }

    @Post('/registation')
    async Registation(
        @Body() dto: RegistationDTO,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.Registation(
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('/login')
    async Login(
        @Body() dto: LoginDTO,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.Login(
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('/refresh-token')
    async RefreshToken(
        @Body('refreshToken') refreshToken: string,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.refreshToken(
            refreshToken,
            ipAddress,
            userAgent
        );
    }

    @Post('/forget-password')
    async ForgetPassword(
        @Body('email') email: string,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.forgetPassword(
            email,
            ipAddress,
            userAgent
        );
    }

    @Post('/verify-otp')
    async VerifyOTP(
        @Body('email') email: string,
        @Body('otp') otp: string,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.verifyOTP(
            email,
            otp,
            ipAddress,
            userAgent
        );
    }

    @Post('/update-password')
    async UpdatePassword(
        @Body('pwdtoken') pwdtoken: string,
        @Body('password') password: string,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] ?? 'Unknown';

        return this.authService.updatePassword(
            pwdtoken,
            password,
            ipAddress,
            userAgent
        );
    }
}
