import { Admin } from '../admins/entities/admin.entity.js';
import { Student } from '../students/entities/student.entity.js';

export function toStudentResponse(student: Student) {
    return {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        createdAt: student.createdAt,
    }
}

export function toAdminResponse(admin: Admin) {
    return {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        createdAt: admin.createdAt,
    }
}