import { IsString, IsNotEmpty, IsEmail, IsOptional } from 'class-validator';
export class UpdateStudentDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsOptional()
    @IsEmail()
    @IsNotEmpty()
    email?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    phone?: string;
}
