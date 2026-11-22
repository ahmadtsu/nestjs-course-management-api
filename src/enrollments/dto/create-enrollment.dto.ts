import { IsInt, IsNotEmpty, IsOptional, IsPositive } from 'class-validator'

export class CreateEnrollmentDto {
    @IsOptional()
    @IsInt()
    @IsPositive()
    studentId?: number;

    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    courseId: number;
}
