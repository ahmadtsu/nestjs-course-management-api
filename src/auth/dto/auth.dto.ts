import { IsEmail, IsNotEmpty, IsString, IsOptional ,MinLength } from 'class-validator';

export class RegisterDto {
    @IsString() @IsNotEmpty()
    name: string;

    @IsEmail() @IsNotEmpty()
    email: string;

    @IsString() @IsNotEmpty()
    phone: string;

    @IsString() @MinLength(8)
    password: string;
}

export class LoginDto {
    @IsEmail() @IsNotEmpty()
    email: string;

    @IsString() @IsNotEmpty()
    password: string;
}

export class RefreshDto {
    @IsOptional()
    @IsString()
    refreshToken?: string;
}