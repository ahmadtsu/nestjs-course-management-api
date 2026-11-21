import { IsString, IsNotEmpty, IsEmail, MinLength } from 'class-validator';


export class CreateStudentDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    phone: string;

    @IsString()
    @MinLength(8)
    password: string;
}
