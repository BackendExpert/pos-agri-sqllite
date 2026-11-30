import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Bill, BillStatus } from "./entities/bill.entity";
import { Repository } from "typeorm";
import { BillItem } from "./entities/bill-items.entity";
import { Loyalty } from "./entities/loyalty.entity";
import { User } from "src/auth/entities/user.entity";
import { Role } from "src/auth/entities/role.entity";
import { AuditAction, AuditLog } from "src/auth/entities/audit-log.entity";
import { EmailService } from "src/common/emails/email.service";
import { JwtService } from "@nestjs/jwt";
import { AuthenticatedUser } from "src/common/interfaces/authenticated-user.interface";
import { BillProfit } from "./entities/bill-profit.entity";
import { BillCreateDto } from "./dto/create-bill.dto";
import { Product } from "src/products/entities/product.entity";
import { Discount, DiscountStatus, DiscountType } from "src/products/entities/discount.entity";

@Injectable()
export class BillService {
    constructor(
        @InjectRepository(Bill)
        private readonly billRepository: Repository<Bill>,

        @InjectRepository(BillItem)
        private readonly billItemsRepository: Repository<BillItem>,

        @InjectRepository(Loyalty)
        private readonly loyaltyRepository: Repository<Loyalty>,

        @InjectRepository(BillProfit)
        private readonly billprofitRepository: Repository<BillProfit>,

        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,

        @InjectRepository(Discount)
        private readonly discountRepository: Repository<Discount>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,

        @InjectRepository(AuditLog)
        private readonly auditlogRepository: Repository<AuditLog>,

        private readonly emailService: EmailService,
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

    async CreateBill(
        user: AuthenticatedUser,
        dto: BillCreateDto,
        ipAddress: string,
        userAgent: string
    ) {
        
    }

}