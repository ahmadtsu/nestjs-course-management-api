import 'reflect-metadata';
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { In } from 'typeorm';
import { AppDataSource } from '../data-source.js';
import { Role } from '../auth/entities/role.entity.js';
import { Permission } from '../auth/entities/permission.entity.js';
import { Admin } from '../admins/entities/admin.entity.js';
import { Student } from '../students/entities/student.entity.js';
import { Course, enDiscountType } from '../courses/entities/course.entity.js';
import { calculateFinalPrice } from '../courses/course-price.utils.js';
import {
  Enrollment,
  enEnrollmentStatus,
} from '../enrollments/entities/enrollment.entity.js';

const ADMIN_PERMISSIONS = [
  'course:create',
  'course:read',
  'course:update',
  'course:delete',
  'student:create',
  'student:list',
  'student:read',
  'student:update',
  'student:delete',
  'admin:create',
  'admin:read',
  'admin:update',
  'admin:delete',
  'enrollment:create',
  'enrollment:list',
  'enrollment:read',
  'enrollment:update',
  'enrollment:delete',
];

const STUDENT_PERMISSIONS = [
  'course:read',
  'student:read',
  'student:update',
  'enrollment:create',
  'enrollment:read',
  'enrollment:update',
];

async function seed() {
  await AppDataSource.initialize();
  console.log('Connected to database. Starting seed...');

  try {
    const roleRepo = AppDataSource.getRepository(Role);
    const permRepo = AppDataSource.getRepository(Permission);
    const adminRepo = AppDataSource.getRepository(Admin);
    const studentRepo = AppDataSource.getRepository(Student);
    const courseRepo = AppDataSource.getRepository(Course);
    const enrollmentRepo = AppDataSource.getRepository(Enrollment);

    // 1. Seed Permissions
    for (const name of ADMIN_PERMISSIONS) {
      const exists = await permRepo.findOneBy({ name });
      if (!exists) {
        await permRepo.save(permRepo.create({ name }));
      }
    }

    // 2. Seed Roles & Role-Permission links
    const allPerms = await permRepo.findBy({ name: In(ADMIN_PERMISSIONS) });
    const studentPerms = await permRepo.findBy({
      name: In(STUDENT_PERMISSIONS),
    });

    let adminRole = await roleRepo.findOneBy({ name: 'admin' });
    if (!adminRole) {
      adminRole = roleRepo.create({ name: 'admin', permissions: allPerms });
    } else {
      adminRole.permissions = allPerms;
    }
    adminRole = await roleRepo.save(adminRole);

    let studentRole = await roleRepo.findOneBy({ name: 'student' });
    if (!studentRole) {
      studentRole = roleRepo.create({
        name: 'student',
        permissions: studentPerms,
      });
    } else {
      studentRole.permissions = studentPerms;
    }
    studentRole = await roleRepo.save(studentRole);

    // 3. Seed Initial Admin (email & password from .env)
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';

    let admin = await adminRepo.findOneBy({ email: adminEmail });
    if (!admin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      admin = await adminRepo.save(
        adminRepo.create({
          name: 'Super Admin',
          email: adminEmail,
          password: hashedPassword,
          refreshToken: null,
          roleId: adminRole.id,
        }),
      );
      console.log(`Seeded admin: ${admin.email}`);
    }

    // 4. Seed 3 Students (1 with active enrollment, 1 with cancelled, 1 with no enrollments)
    const studentSeeds = [
      {
        name: 'Sara Mohammad',
        email: 'sara@example.com',
        phone: '+33123456789',
        password: 'sara-pass-1',
      },
      {
        name: 'Omar Hassan',
        email: 'omar@example.com',
        phone: '+33123456790',
        password: 'omar-pass-1',
      },
      {
        name: 'Lina Kareem',
        email: 'lina@example.com',
        phone: '+33123456791',
        password: 'lina-pass-1',
      },
    ];

    const students: Student[] = [];
    for (const s of studentSeeds) {
      let student = await studentRepo.findOneBy({ email: s.email });
      if (!student) {
        const hashedPassword = await bcrypt.hash(s.password, 10);
        student = await studentRepo.save(
          studentRepo.create({
            name: s.name,
            email: s.email,
            phone: s.phone,
            password: hashedPassword,
            refreshToken: null,
            roleId: studentRole.id,
          }),
        );
      }
      students.push(student);
    }
    console.log(`Students ready: ${students.length}`);

    // 5. Seed 4 Courses (NONE, PERCENTAGE, FIXED, and isActive: false)
    const courseSeeds = [
      {
        title: 'TypeScript Fundamentals',
        description: 'No discount course',
        price: 100,
        discountType: enDiscountType.NONE,
        discountValue: 0,
        isActive: true,
      },
      {
        title: 'NestJS Backend Mastery',
        description: '20% percentage discount course',
        price: 150,
        discountType: enDiscountType.PERCENTAGE,
        discountValue: 20,
        isActive: true,
      },
      {
        title: 'PostgreSQL Deep Dive',
        description: '$25 fixed discount course',
        price: 125,
        discountType: enDiscountType.FIXED,
        discountValue: 25,
        isActive: true,
      },
      {
        title: 'Legacy PHP Archive',
        description: 'Inactive course — enrollments must be blocked',
        price: 80,
        discountType: enDiscountType.NONE,
        discountValue: 0,
        isActive: false,
      },
    ];

    const courses: Course[] = [];
    for (const c of courseSeeds) {
      let course = await courseRepo.findOneBy({ title: c.title });
      if (!course) {
        course = await courseRepo.save(courseRepo.create(c));
      }
      courses.push(course);
    }
    console.log(`Courses ready: ${courses.length}`);

    // 6. Seed Enrollments (1 ACTIVE, 1 CANCELLED, 1 blocked attempt on inactive course)
    // Note: students[2] (Lina) intentionally has NO enrollments.
    const enrollmentCases = [
      {
        student: students[0],
        course: courses[1],
        status: enEnrollmentStatus.ACTIVE,
      },
      {
        student: students[1],
        course: courses[2],
        status: enEnrollmentStatus.CANCELLED,
      },
      {
        student: students[0],
        course: courses[3],
        status: enEnrollmentStatus.ACTIVE,
      }, // inactive course -> blocked
    ];

    for (const item of enrollmentCases) {
      if (!item.course.isActive) {
        console.log(
          `Blocked enrollment for "${item.student.name}" on inactive course "${item.course.title}"`,
        );
        continue;
      }

      const existing = await enrollmentRepo.findOneBy({
        studentId: item.student.id,
        courseId: item.course.id,
        status: item.status,
      });

      if (!existing) {
        const finalPrice = calculateFinalPrice(
          item.course.price,
          item.course.discountType,
          item.course.discountValue,
        );

        await enrollmentRepo.save(
          enrollmentRepo.create({
            studentId: item.student.id,
            courseId: item.course.id,
            status: item.status,
            priceAtEnrollment: finalPrice,
          }),
        );
      }
    }

    console.log('Database seeding completed successfully!');
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
