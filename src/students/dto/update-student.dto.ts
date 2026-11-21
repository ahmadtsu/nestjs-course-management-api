import { IsString, IsNotEmpty, IsEmail, IsOptional } from 'class-validator';
export class UpdateStudentDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    phone?: string;
}
