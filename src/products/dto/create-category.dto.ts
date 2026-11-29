import { IsString } from "class-validator";

export class createCategoryDTO {
    @IsString()
    categoryName!: string
}