import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ProductService } from "./product.service";
import type { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { JwtAuthGuard } from "src/common/guard/jwt-auth.guard";
import { createCategoryDTO } from "./dto/create-category.dto";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { Request } from "express";
import { getClientIp } from "src/common/utils/location.util";
import { CategoryStatus } from "./entities/category.entity";

@Controller("api/v1/product")
export class ProductController {
    constructor(
        private readonly productService: ProductService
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

    @Post('/create-category')
    @UseGuards(JwtAuthGuard)
    async CreateCategory(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: createCategoryDTO,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.createCategory(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Patch('/update-category')
    @UseGuards(JwtAuthGuard)
    async UpdateCategory(
        @CurrentUser() user: AuthenticatedUser,
        @Body('categoryId') categoryId: string,
        @Body() dto: createCategoryDTO,
        @Body('categoryStatus') categoryStatus: CategoryStatus,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.updateCategory(
            user,
            categoryId,
            dto,
            categoryStatus,
            ipAddress,
            userAgent
        );
    }

    @Get('/fetch-categories')
    @UseGuards(JwtAuthGuard)
    async fetchCategories(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.productService.fetchAllCategories(user)
    }

    @Get('/fetch-categories/:id')
    @UseGuards(JwtAuthGuard)
    async fetchCategory(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') categoryId: string
    ) {
        return this.productService.fetchCategorybyID(
            user,
            categoryId
        )
    }

}