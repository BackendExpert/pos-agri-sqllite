import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailService } from "src/common/emails/email.service";
import { User } from "src/auth/entities/user.entity";
import { Role } from "src/auth/entities/role.entity";
import { AuditLog } from "src/auth/entities/audit-log.entity";
import { JwtService } from "@nestjs/jwt";
import { BillController } from "./bill.controller";
import { BillService } from "./bill.service";
import { Bill } from "./entities/bill.entity";
import { BillItem } from "./entities/bill-items.entity";
import { Loyalty } from "./entities/loyalty.entity";
import { BillProfit } from "./entities/bill-profit.entity";
import { Product } from "src/products/entities/product.entity";
import { Discount } from "src/products/entities/discount.entity";

@Module({
    imports: [
        ConfigModule,
        TypeOrmModule.forFeature([
            Bill,
            BillItem,
            Loyalty,
            BillProfit,
            Product,
            Discount,
            User,
            Role,
            AuditLog,
        ])
    ],

    controllers: [BillController],
    providers: [BillService, JwtService, EmailService],
    exports: [BillService]
})

export class BillModule { }
