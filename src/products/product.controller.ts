import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ProductService } from "./product.service";
import type { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { JwtAuthGuard } from "src/common/guard/jwt-auth.guard";
import { createCategoryDTO } from "./dto/create-category.dto";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import type { Request } from "express";
import { getClientIp } from "src/common/utils/location.util";
import { CategoryStatus } from "./entities/category.entity";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { CreateDiscountDTO } from "./dto/create-discount.dto";
import { UpdateDiscountDTO } from "./dto/update-discount.dto";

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

    @Get('/fetch-category/:id')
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

    @Post('/create-product')
    @UseGuards(JwtAuthGuard)
    async CreateProduct(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateProductDto,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.CreateProduct(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Patch('/update-product/:id')
    @UseGuards(JwtAuthGuard)
    async updateProduct(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') productId: string,
        @Body() dto: UpdateProductDto,
        @Req() request: Request
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.updateProduct(
            user,
            productId,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Get('/fetch-products')
    @UseGuards(JwtAuthGuard)
    async fetchProducts(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.productService.fetchAllProducts(user)
    }

    @Get('/fetch-product/:id')
    @UseGuards(JwtAuthGuard)
    async fetchoneProducts(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') productId: string
    ) {
        return this.productService.fetchOneProduct(
            user,
            productId
        )
    }

    @Post('/create-discount')
    @UseGuards(JwtAuthGuard)
    async CreateDiscount(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateDiscountDTO,
        @Req() request: Request
    ) {
        this.checkSuperAdmin(user)

        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.CreateDiscount(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Patch('/update-discount/:id')
    @UseGuards(JwtAuthGuard)
    async updateDiscount(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') discountID: string,
        @Body() dto: UpdateDiscountDTO,
        @Req() request: Request
    ) {
        this.checkSuperAdmin(user)

        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || '';

        return this.productService.updateDiscount(
            user,
            discountID,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Get('/fetch-discounts')
    @UseGuards(JwtAuthGuard)
    async fetchDiscount(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.productService.fetchDiscounts(
            user
        )
    }

    @Get('/fetch-discount/:id')
    @UseGuards(JwtAuthGuard)
    async fetchDiscountbyId(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') discountID: string
    ) {
        return this.productService.fetchDiscountbyID(
            user,
            discountID
        )
    }
}