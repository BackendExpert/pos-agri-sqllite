import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Product, ProductStatus } from "./entities/product.entity";
import { Repository } from "typeorm";
import { Category, CategoryStatus } from "./entities/category.entity";
import { Discount } from "./entities/discount.entity";
import { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { createCategoryDTO } from "./dto/create-category.dto";
import { AuditAction, AuditLog } from "src/auth/entities/audit-log.entity";
import { EmailService } from "src/common/emails/email.service";
import { User } from "src/auth/entities/user.entity";
import { Role } from "src/auth/entities/role.entity";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

@Injectable()
export class ProductService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,

        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>,

        @InjectRepository(Discount)
        private readonly discountRepository: Repository<Discount>,

        @InjectRepository(AuditLog)
        private readonly auditlogRepository: Repository<AuditLog>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,

        private readonly emailService: EmailService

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


    async createCategory(
        user: AuthenticatedUser,
        dto: createCategoryDTO,
        ipAddress: string,
        userAgent: string
    ) {
        const checkcategory = await this.categoryRepository.findOne(
            { where: { categoryName: dto.categoryName } }
        )

        if (checkcategory) {
            throw new ConflictException("The Category Already Created in System")
        }

        const create_category = this.categoryRepository.create({
            categoryName: dto.categoryName,
        });

        await this.categoryRepository.save(create_category);

        const staff_role = await this.roleRepository.findOne(
            { where: { role: "STAFF" } }
        )

        if (!staff_role) {
            throw new NotFoundException("The Staff Role cannot be found")
        }

        const fech_staffs = await this.userRepository.find(
            { where: { roleId: staff_role.id } }
        );

        await Promise.all(
            fech_staffs.map(async (staff) => {
                const name = staff.email.split("@")[0].replace(/[._-]/g, " ");

                await this.emailService.sendNotificationEmail(staff.email, {
                    name,
                    title: "New Category Created Success",
                    message: `New Category ${dto.categoryName} Created Success`,
                    date: new Date().toLocaleString(),
                });
            })
        );


        const name = user.email.split("@")[0].replace(/[._-]/g, " ");

        await this.emailService.sendNotificationEmail(user.email, {
            name,
            title: "New Category Created Success",
            message: `New Category ${dto.categoryName} Created Success`,
            date: new Date().toLocaleString(),
        });

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.CREATE,
            "New Product Category Created",
            ipAddress,
            userAgent,
            '/product/create-category',
            {
                email: user.email,
            });

        return {
            success: true,
            message: 'New Product Category Created Success'
        };
    }

    async updateCategory(
        user: AuthenticatedUser,
        categoryId: string,
        dto: createCategoryDTO,
        categoryStatus: CategoryStatus,
        ipAddress: string,
        userAgent: string
    ) {
        const checkcategory = await this.categoryRepository.findOne(
            { where: { id: categoryId } }
        );

        if (!checkcategory) {
            throw new NotFoundException("The Category Cannot be found");
        }

        await this.categoryRepository.update(
            { id: categoryId },
            {
                categoryName: dto.categoryName,
                categoryStatus: categoryStatus
            }
        );

        const name = user.email.split("@")[0].replace(/[._-]/g, " ");

        await this.emailService.sendNotificationEmail(user.email, {
            name,
            title: "Product Category Updated Successfully",
            message: `Category ${checkcategory.categoryName} updated to ${dto.categoryName} with status ${categoryStatus} successfully`,
            date: new Date().toLocaleString(),
        });

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.UPDATE,
            "Product Category Updated",
            ipAddress,
            userAgent,
            '/product/update-category',
            {
                email: user.email,
                categoryId,
                oldCategoryName: checkcategory.categoryName,
                newCategoryName: dto.categoryName,
                oldCategoryStatus: checkcategory.categoryStatus,
                newCategoryStatus: categoryStatus,
            }
        );

        return {
            success: true,
            message: 'Product Category Updated Successfully'
        };
    }

    async fetchAllCategories(
        user: AuthenticatedUser
    ) {
        const fetch_categories = await this.categoryRepository.find({
            order: {
                createdAt: 'DESC'
            }
        });

        return {
            success: true,
            message: "All Categories Fetched Successfully",
            count: fetch_categories.length,
            result: fetch_categories
        };
    }

    async fetchCategorybyID(
        user: AuthenticatedUser,
        categoryId: string
    ) {
        const fetch_categories = await this.categoryRepository.findOne(
            { where: { id: categoryId } }
        );

        if (!fetch_categories) {
            throw new NotFoundException("The Category Cannot be found");
        }

        return {
            success: true,
            message: "Category Fetched Successfully",
            result: fetch_categories
        };
    }

    async CreateProduct(
        user: AuthenticatedUser,
        dto: CreateProductDto,
        ipAddress: string,
        userAgent: string
    ) {
        const checkuser = await this.userRepository.findOne(
            { where: { email: user.email } }
        )

        if (!checkuser) {
            throw new NotFoundException("The User Cannot be found")
        }

        const checkproduct = await this.productRepository.findOne(
            {
                where: {
                    productName: dto.productName,
                    sku: dto.sku,
                }
            }
        )

        if (checkproduct) {
            throw new ConflictException("The Product already in the System")
        }

        const create_product = this.productRepository.create({
            ...dto,
            productStatus: dto.productStatus ?? ProductStatus.PENDING
        })

        await this.productRepository.save(create_product);

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.CREATE,
            "New Product Created",
            ipAddress,
            userAgent,
            '/product/create-product',
            {
                email: user.email,
            });

        return {
            success: true,
            message: 'New Product Created Success'
        };
    }

    async updateProduct(
        user: AuthenticatedUser,
        productId: string,
        dto: UpdateProductDto,
        ipAddress: string,
        userAgent: string
    ) {
        const checkuser = await this.userRepository.findOne(
            { where: { email: user.email } }
        )

        if (!checkuser) {
            throw new NotFoundException("The User Cannot be found")
        }

        const checkproduct = await this.productRepository.findOne(
            { where: { id: productId } }
        )

        if (!checkproduct) {
            throw new NotFoundException("The Product Cannot be found")
        }

        if (dto.productName || dto.sku) {
            const existingProduct = await this.productRepository.findOne({
                where: [
                    ...(dto.productName ? [{ productName: dto.productName }] : []),
                    ...(dto.sku ? [{ sku: dto.sku }] : [])
                ]
            })

            if (existingProduct && existingProduct.id !== productId) {
                throw new ConflictException("The Product already in the System")
            }
        }

        Object.assign(checkproduct, dto);

        await this.productRepository.save(checkproduct);

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.UPDATE,
            "Product Updated",
            ipAddress,
            userAgent,
            '/product/update-product',
            {
                email: user.email,
                productId: productId,
            }
        );

        return {
            success: true,
            message: 'Product Updated Success'
        };
    }

    async fetchAllProducts (
        user: AuthenticatedUser
    ) {
        const allproducts = await this.productRepository.find()

        return {
            success: true,
            message: "All Product Fetched Success",
            result: allproducts
        }
    }   

    async fetchOneProduct (
        user: AuthenticatedUser,
        productID: string
    ) {
        const one_product = await this.productRepository.findOne(
            { where: { id: productID }}
        )

        if(!one_product) {
            throw new NotFoundException("The Product Cannot be found")
        }

        return {
            success: true,
            message: "The Product Fetched Success",
            result: one_product
        }
    }   

}