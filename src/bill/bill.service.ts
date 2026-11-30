import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Bill, BillStatus } from "./entities/bill.entity";
import { Repository, In } from "typeorm";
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
        let check_loylty_member = await this.loyaltyRepository.findOne(
            { where: { mobileNumber: dto.mobileNumber } }
        )

        if (!check_loylty_member && dto.mobileNumber) {
            check_loylty_member = this.loyaltyRepository.create({
                mobileNumber: dto.mobileNumber,
                customerName: dto.customerName || "Unknown Customer"
            })

            check_loylty_member = await this.loyaltyRepository.save(check_loylty_member)
        }

        const fetch_products = await this.productRepository.find({
            where: {
                id: In(dto.items.map((item) => item.productId))
            },
            relations: {
                category: true
            }
        })

        const discount_ids = dto.items
            .map((item) => item.discount)
            .filter((discount): discount is string => !!discount)

        const fetch_discounts = discount_ids.length > 0
            ? await this.discountRepository.find({
                where: {
                    id: In(discount_ids)
                }
            })
            : []

        const bill_items = dto.items.map((item) => {
            const fetch_product = fetch_products.find(
                (product) => product.id === item.productId
            )

            if (!fetch_product) {
                throw new NotFoundException(`Product Not Found: ${item.productId}`)
            }

            const fetch_discount = item.discount
                ? fetch_discounts.find((discount) => discount.id === item.discount)
                : null

            if (item.discount && !fetch_discount) {
                throw new NotFoundException(`Discount Not Found: ${item.discount}`)
            }

            if (fetch_discount && fetch_discount.discountStatus !== DiscountStatus.ACTIVE) {
                throw new BadRequestException("This Discount is Not Active")
            }

            const unitPrice = Number(fetch_product.sellingPrice)
            const subtotal = unitPrice * item.quantity

            let discountAmount = 0

            if (fetch_discount) {
                if (fetch_discount.discountType === DiscountType.PERCENTAGE) {
                    discountAmount = subtotal * Number(fetch_discount.discountValue) / 100
                }

                if (fetch_discount.discountType === DiscountType.FIXED) {
                    discountAmount = Number(fetch_discount.discountValue)
                }

                if (discountAmount > subtotal) {
                    discountAmount = subtotal
                }
            }

            const totalPrice = subtotal - discountAmount

            return {
                product: fetch_product,
                productId: fetch_product.id,
                productName: fetch_product.productName,
                sku: fetch_product.sku,
                barcode: fetch_product.barcode,
                category: fetch_product.category,
                purchasePrice: fetch_product.purchasePrice,
                sellingPrice: fetch_product.sellingPrice,
                stockQuantity: fetch_product.stockQuantity,
                unit: fetch_product.unit,
                quantity: item.quantity,
                unitPrice: unitPrice,
                discount: fetch_discount,
                discountAmount: Number(discountAmount.toFixed(2)),
                subtotal: Number(subtotal.toFixed(2)),
                totalPrice: Number(totalPrice.toFixed(2))
            }
        })

        const subtotal = bill_items.reduce((total, item) => total + Number(item.subtotal), 0)

        const totalDiscount = bill_items.reduce((total, item) => total + Number(item.discountAmount), 0)

        const taxAmount = Number(dto.taxAmount ?? 0)
        const billTotal = Number((subtotal - totalDiscount + taxAmount).toFixed(2))
        const paidAmount = Number(dto.paidAmount ?? 0)
        const balance = Number((paidAmount - billTotal).toFixed(2))

        const product_quantities = new Map<string, number>()

        for (const item of bill_items) {
            const current_quantity = product_quantities.get(item.productId) || 0
            product_quantities.set(item.productId, current_quantity + item.quantity)
        }

        for (const [productId, quantity] of product_quantities) {
            const fetch_product = fetch_products.find(
                (product) => product.id === productId
            )

            if (!fetch_product) {
                throw new NotFoundException(`Product Not Found: ${productId}`)
            }

            if (Number(fetch_product.stockQuantity) - quantity < 2) {
                throw new BadRequestException(`Insufficient Stock: ${fetch_product.productName}`)
            }
        }

        for (const [productId, quantity] of product_quantities) {
            const fetch_product = fetch_products.find(
                (product) => product.id === productId
            )

            if (!fetch_product) {
                throw new NotFoundException(`Product Not Found: ${productId}`)
            }

            fetch_product.stockQuantity = Number(fetch_product.stockQuantity) - quantity

            await this.productRepository.save(fetch_product)
        }

        let earnedPoints = 0

        if (check_loylty_member) {
            earnedPoints = Math.floor(billTotal / 100)

            check_loylty_member.loyaltyPoints = Number(check_loylty_member.loyaltyPoints) + earnedPoints
            check_loylty_member.totalSpent = Number(check_loylty_member.totalSpent) + billTotal
            check_loylty_member.totalBills = Number(check_loylty_member.totalBills) + 1

            await this.loyaltyRepository.save(check_loylty_member)
        }

        const create_bill = this.billRepository.create({
            billNumber: `BILL-${Date.now()}`,
            subTotal: Number(subtotal.toFixed(2)),
            discountAmount: Number(totalDiscount.toFixed(2)),
            taxAmount: Number(taxAmount.toFixed(2)),
            totalAmount: billTotal,
            paidAmount: Number(paidAmount.toFixed(2)),
            balanceAmount: balance < 0 ? Math.abs(balance) : 0,
            paymentMethod: dto.paymentMethod,
            billStatus: balance >= 0 ? BillStatus.PAID : BillStatus.PARTIALLY_PAID
        })

        const save_bill = await this.billRepository.save(create_bill)

        const create_bill_items = bill_items.map((item) => {
            return this.billItemsRepository.create({
                billId: save_bill.id,
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                discountAmount: item.discountAmount,
                totalPrice: item.totalPrice
            })
        })

        const save_bill_items = await this.billItemsRepository.save(create_bill_items)

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.CREATE,
            "Bill Created",
            ipAddress,
            userAgent,
            '/bill/create-bill',
            {
                email: user.email,
                billID: save_bill.id,
                billNumber: save_bill.billNumber,
                billStatus: save_bill.billStatus,
                totalAmount: save_bill.totalAmount
            }
        )

        return {
            success: true,
            message: "Bill Items Fetched Success",
            customer: check_loylty_member,
            items: bill_items,
            billSummary: {
                subtotal: Number(subtotal.toFixed(2)),
                totalDiscount: Number(totalDiscount.toFixed(2)),
                taxAmount: Number(taxAmount.toFixed(2)),
                billTotal: billTotal,
                paidAmount: Number(paidAmount.toFixed(2)),
                balance: balance > 0 ? balance : 0,
                dueAmount: balance < 0 ? Math.abs(balance) : 0
            },
            loyaltySummary: {
                earnedPoints: earnedPoints,
                totalLoyaltyPoints: check_loylty_member
                    ? Number(check_loylty_member.loyaltyPoints)
                    : 0,
                totalSpent: check_loylty_member
                    ? Number(check_loylty_member.totalSpent)
                    : 0,
                totalBills: check_loylty_member
                    ? Number(check_loylty_member.totalBills)
                    : 0
            }
        }
    }


    async CancelBill(
        user: AuthenticatedUser,
        billId: string,
        mobileNumber: string,
        ipAddress: string,
        userAgent: string
    ) {
        const fetch_bill = await this.billRepository.findOne({
            where: {
                id: billId
            }
        })

        if (!fetch_bill) {
            throw new NotFoundException("Bill Not Found")
        }

        if (fetch_bill.billStatus === BillStatus.CANCELLED) {
            throw new BadRequestException("This Bill Is Already Cancelled")
        }

        if (fetch_bill.billStatus === BillStatus.REFUNDED) {
            throw new BadRequestException("This Bill Has Already Been Refunded")
        }

        const fetch_bill_items = await this.billItemsRepository.find({
            where: {
                billId: fetch_bill.id
            }
        })

        if (fetch_bill_items.length === 0) {
            throw new BadRequestException("No Bill Items Found")
        }

        const fetch_loyalty_member = mobileNumber
            ? await this.loyaltyRepository.findOne({ where: { mobileNumber: mobileNumber } })
            : null

        for (const item of fetch_bill_items) {
            const fetch_product = await this.productRepository.findOne({ where: { id: item.productId } })

            if (!fetch_product) {
                throw new NotFoundException(`Product Not Found: ${item.productId}`)
            }

            fetch_product.stockQuantity = Number(fetch_product.stockQuantity) + Number(item.quantity)

            await this.productRepository.save(fetch_product)
        }

        let reversedPoints = 0

        if (fetch_loyalty_member) {
            reversedPoints = Math.floor(Number(fetch_bill.totalAmount) / 100)

            fetch_loyalty_member.loyaltyPoints = Math.max(0, Number(fetch_loyalty_member.loyaltyPoints) - reversedPoints)
            fetch_loyalty_member.totalSpent = Math.max(0, Number(fetch_loyalty_member.totalSpent) - Number(fetch_bill.totalAmount))
            fetch_loyalty_member.totalBills = Math.max(0, Number(fetch_loyalty_member.totalBills) - 1)

            await this.loyaltyRepository.save(fetch_loyalty_member)
        }

        fetch_bill.billStatus = BillStatus.CANCELLED

        const save_bill = await this.billRepository.save(fetch_bill)

        await this.createAuditLog(
            user.id,
            user.id,
            AuditAction.UPDATE,
            "Bill Cancelled",
            ipAddress,
            userAgent,
            '/bill/cancel-bill',
            {
                email: user.email,
                billID: billId,
                billNumber: save_bill.billNumber,
                billStatus: save_bill.billStatus,
                restoredItems: fetch_bill_items.length,
                loyaltyReversed: !!fetch_loyalty_member,
                reversedPoints: reversedPoints
            }
        )

        return {
            success: true,
            message: "Bill Cancelled Successfully",
            result: {
                billId: save_bill.id,
                billNumber: save_bill.billNumber,
                billStatus: save_bill.billStatus,
                restoredItems: fetch_bill_items.length,
                loyaltySummary: {
                    loyaltyReversed: !!fetch_loyalty_member,
                    reversedPoints: reversedPoints,
                    totalLoyaltyPoints: fetch_loyalty_member ? Number(fetch_loyalty_member.loyaltyPoints) : 0,
                    totalSpent: fetch_loyalty_member ? Number(fetch_loyalty_member.totalSpent) : 0,
                    totalBills: fetch_loyalty_member ? Number(fetch_loyalty_member.totalBills) : 0
                }
            }
        }
    }

}

