import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailService } from "src/common/emails/email.service";
import { User } from "src/auth/entities/user.entity";
import { Role } from "src/auth/entities/role.entity";
import { AuditLog } from "src/auth/entities/audit-log.entity";
import { JwtService } from "@nestjs/jwt";
import { ProductController } from "./product.controller";
import { ProductService } from "./product.service";
import { Product } from "./entities/product.entity";
import { Category } from "./entities/category.entity";
import { Discount } from "./entities/discount.entity";

@Module({
    imports: [
        ConfigModule,
        TypeOrmModule.forFeature([
            User,
            Role,
            AuditLog,
            Product,
            Category,
            Discount
        ])
    ],

    controllers: [ProductController],
    providers: [ProductService, JwtService, EmailService],
    exports: [ProductService]
})

export class ProductModule { }
