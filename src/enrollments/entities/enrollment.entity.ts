import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm'
import { Student } from '../../students/entities/student.entity.js'
import { Course } from '../../courses/entities/course.entity.js'

export enum enEnrollmentStatus {
    ACTIVE = 'ACTIVE',
    CANCELLED = 'CANCELLED',
}

@Entity()
@Index('IDX_enrollment_student_course', ['studentId', 'courseId'])
export class Enrollment {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    studentId: number;

    @ManyToOne(() => Student, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Index('IDX_enrollment_courseId')
    @Column()
    courseId: number;

    @ManyToOne(() => Course, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'courseId' })
    course: Course;

    @Column({ type: 'enum', enum: enEnrollmentStatus, default: enEnrollmentStatus.ACTIVE })
    status: enEnrollmentStatus;

    @Column({ type: 'float' })
    priceAtEnrollment: number;

    @CreateDateColumn()
    enrolledAt: Date;
}
