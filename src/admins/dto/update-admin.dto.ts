import { PartialType } from '@nestjs/mapped-types';
import { IsString, IsOptional, IsNotEmpty, IsEmail } from 'class-validator';

export class UpdateAdminDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsOptional()
    @IsEmail()
    @IsNotEmpty()
    email?: string;
}
