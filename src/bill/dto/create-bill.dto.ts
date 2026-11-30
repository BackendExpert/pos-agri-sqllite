import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested, IsNumber, IsInt, Min, IsEnum, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { BillStatus, PaymentMethod } from '../entities/bill.entity';
import { Discount } from 'src/products/entities/discount.entity';

export class BillItemDto {
    @IsString()
    @IsNotEmpty()
    productId!: string;

    @IsInt()
    @Min(1)
    quantity!: number;

    @IsOptional()
    @IsUUID()
    discount?: string;
}

export class BillCreateDto {
    @IsOptional()
    @IsString()
    mobileNumber?: string;

    @IsOptional()
    @IsString()
    customerName?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BillItemDto)
    items!: BillItemDto[];

    @IsOptional()
    discount?: Discount;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    taxAmount?: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    paidAmount!: number;

    @IsEnum(PaymentMethod)
    paymentMethod!: PaymentMethod;

    @IsOptional()
    @IsEnum(BillStatus)
    billStatus?: BillStatus;
}