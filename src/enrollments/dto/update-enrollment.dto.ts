import { enEnrollmentStatus } from '../entities/enrollment.entity.js'
import { IsEnum,  IsNotEmpty } from 'class-validator'

export class UpdateEnrollmentDto {
    @IsNotEmpty()
    @IsEnum(enEnrollmentStatus)
    status: enEnrollmentStatus;
}
