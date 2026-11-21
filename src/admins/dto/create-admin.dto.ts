import { IsString, IsNotEmpty, IsEmail , MinLength} from 'class-validator'

export class CreateAdminDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;
}
