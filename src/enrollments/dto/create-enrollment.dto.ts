import { IsInt, IsNotEmpty, IsPositive } from 'class-validator'

export class CreateEnrollmentDto {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    studentId: number;

    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    courseId: number;
}
