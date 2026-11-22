import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'
import * as bcrypt from 'bcrypt';
import { Role } from '../auth/entities/role.entity.js';
import { Permission } from '../auth/entities/permission.entity.js'
import { Admin } from '../admins/entities/admin.entity.js';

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

@Injectable()
export class SeedService implements OnModuleInit {
    constructor(
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        @InjectRepository(Permission) private permRepo: Repository<Permission>,
        @InjectRepository(Admin) private adminRepo: Repository<Admin>,
    ) { }

    async onModuleInit() {
        const adminRole = await this.upsertRoleWithPermessions('admin', ADMIN_PERMISSIONS);
        await this.upsertRoleWithPermessions('student', STUDENT_PERMISSIONS);

        const adminCount = await this.adminRepo.count();
        if (adminCount === 0) {
            const hashedPassword = await bcrypt.hash('admin12345', 10);
            await this.adminRepo.save(
                this.adminRepo.create({
                    name: 'Super Admin',
                    email: 'admin@example.com',
                    password: hashedPassword,
                    refreshToken: null,
                    roleId: adminRole.id,
                }),
            );
        }
    }

    private async upsertRoleWithPermessions(roleName: string, permNames: string[]) {
        for (const name of permNames) {
            const exists = await this.permRepo.findOneBy({ name });
            if (!exists) {
                await this.permRepo.save({ name });
            }
        }

        const perms = await this.permRepo.findBy({
            name: In(permNames),
        })

        let role = await this.roleRepo.findOneBy({ name: roleName });
        if (!role) {
            role = this.roleRepo.create({ name: roleName, permissions: perms });
        } else {
            role.permissions = perms;
        }

        return await this.roleRepo.save(role);
    }


}
