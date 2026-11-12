import { enDiscountType } from '../entities/course.entity.js'
import { IsString, IsBoolean ,  IsNotEmpty , IsEnum, IsOptional , Min , IsNumber } from 'class-validator';

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title: string;


    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsEnum(enDiscountType)
    discountType?: enDiscountType;

    @IsOptional()
    @IsNumber()
    @Min(0)
    discountValue?: number;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
