import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, IsDateString, IsEnum, Min } from 'class-validator';
import { ProductStatus } from '../entities/product.entity';

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    productName!: string;

    @IsString()
    @IsNotEmpty()
    sku!: string;

    @IsOptional()
    @IsString()
    barcode?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsString()
    @IsNotEmpty()
    categoryId!: string;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    purchasePrice!: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    sellingPrice!: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    stockQuantity?: number;

    @IsOptional()
    @IsString()
    unit?: string;

    @IsOptional()
    @IsDateString()
    expiryDate?: Date;

    @IsOptional()
    @IsEnum(ProductStatus)
    productStatus?: ProductStatus;
}