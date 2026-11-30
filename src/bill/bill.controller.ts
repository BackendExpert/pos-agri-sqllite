import { Body, Controller, ForbiddenException, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { BillService } from "./bill.service";
import type { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { JwtAuthGuard } from "src/common/guard/jwt-auth.guard";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { Request } from "express";
import { BillCreateDto } from "./dto/create-bill.dto";
import { getClientIp } from "src/common/utils/location.util";

@Controller('api/v1/bill')
export class BillController {
    constructor(
        private readonly billService: BillService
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

    @Post('/create-bill')
    @UseGuards(JwtAuthGuard)
    async CreateBill(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: BillCreateDto,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.billService.CreateBill(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('/cancel-bill/:billId')
    @UseGuards(JwtAuthGuard)
    async CancelBill(
        @CurrentUser() user: AuthenticatedUser,
        @Param('billId') billId: string,
        @Query('mobileNumber') mobileNumber: string,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.billService.CancelBill(
            user,
            billId,
            mobileNumber,
            ipAddress,
            userAgent
        );
    }

}