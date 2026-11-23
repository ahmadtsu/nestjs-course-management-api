import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Role } from './auth/entities/role.entity.js';
import { Permission } from './auth/entities/permission.entity.js';
import { Admin } from './admins/entities/admin.entity.js';
import { Student } from './students/entities/student.entity.js';
import { Course } from './courses/entities/course.entity.js';
import { Enrollment } from './enrollments/entities/enrollment.entity.js';
import { CreateRolesAndPermissions1795408301113 } from './migrations/1795408301113-CreateRolesAndPermissions.js';
import { CreateAdmins1795409320751 } from './migrations/1795409320751-CreateAdmins.js';
import { CreateStudents1795409321275 } from './migrations/1795409321275-CreateStudents.js';
import { CreateCourses1795410278117 } from './migrations/1795410278117-CreateCourses.js';
import { CreateEnrollments1795410278581 } from './migrations/1795410278581-CreateEnrollments.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'course_auth_db',
  synchronize: false,
  entities: [Role, Permission, Admin, Student, Course, Enrollment],
  migrations: [
    CreateRolesAndPermissions1795408301113,
    CreateAdmins1795409320751,
    CreateStudents1795409321275,
    CreateCourses1795410278117,
    CreateEnrollments1795410278581,
  ],
});
