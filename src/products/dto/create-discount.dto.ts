import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, IsDateString, Min } from 'class-validator';
import { DiscountType, DiscountStatus } from '../entities/discount.entity';

export class CreateDiscountDTO {
    @IsString()
    @IsNotEmpty()
    discountName!: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsEnum(DiscountType)
    discountType!: DiscountType;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    discountValue!: number;

    @IsOptional()
    @IsDateString()
    startDate?: Date;

    @IsOptional()
    @IsDateString()
    endDate?: Date;

    @IsOptional()
    @IsEnum(DiscountStatus)
    discountStatus?: DiscountStatus;
}