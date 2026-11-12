import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'
import { Role } from '../auth/entities/role.entity.js';
import { Permission } from '../auth/entities/permission.entity.js'

@Injectable()
export class SeedService implements OnModuleInit {
    constructor(
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        @InjectRepository(Permission) private permRepo: Repository<Permission>,
    ) { }

    onModuleInit() {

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
