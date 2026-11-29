
import { Body, Controller, ForbiddenException, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { getClientIp } from "src/common/utils/location.util";
import { AdminService } from "./admin.service";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { AccountStatus } from "src/auth/entities/user.entity";
import { JwtAuthGuard } from "src/common/guard/jwt-auth.guard";

@Controller('api/v1/admin')
export class AdminController {
    constructor(
        private readonly adminService: AdminService
    ) { }

    private checkSuperAdmin(
        user: AuthenticatedUser,
    ) {
        if (!user) {
            throw new ForbiddenException('Authentication required');
        }

        if (user.role !== 'SUPERADMIN') {
            throw new ForbiddenException('Only SUPERADMIN can perform this action');
        }
    }

    @Post('/role-update')
    @UseGuards(JwtAuthGuard)
    async updateUserRole(
        @CurrentUser() user: AuthenticatedUser,
        @Body('userId') userId: string,
        @Body('role') role: string,
        @Req() request: Request
    ) {
        this.checkSuperAdmin(user);

        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.adminService.updateUserRole(
            user,
            userId,
            role,
            ipAddress,
            userAgent
        );
    }

    @Post('/status-update')
    @UseGuards(JwtAuthGuard)
    async updateAccoutStatus(
        @CurrentUser() user: AuthenticatedUser,
        @Body('userId') userId: string,
        @Body('status') status: AccountStatus,
        @Req() request: Request
    ) {
        this.checkSuperAdmin(user);

        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.adminService.updateAccountStatus(
            user,
            userId,
            status,
            ipAddress,
            userAgent
        );
    }
}

