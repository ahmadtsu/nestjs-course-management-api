import { randomUUID } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import {
    ConflictException,
    Injectable,
    UnauthorizedException
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin } from '../admins/entities/admin.entity.js';
import { Student } from '../students/entities/student.entity.js';
import { Role } from './entities/role.entity.js';
import { RegisterDto, LoginDto } from './dto/auth.dto.js';
import { toStudentResponse } from './sanitize.utils.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(Admin) private adminRepo: Repository<Admin>,
        @InjectRepository(Student) private studentRepo: Repository<Student>,
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto)
    {
        const emailTaken = 
            (await this.adminRepo.findOneBy({email: dto.email})) ||
            (await this.studentRepo.findOneBy({email:dto.email}));

        const phoneTaken = await this.studentRepo.findOneBy({ phone: dto.phone });

        if (emailTaken || phoneTaken) {
            throw new ConflictException('Email or phone already exists');
        }

        const studentRole = await this.roleRepo.findOneByOrFail({ name: 'student' });
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const newStudent = this.studentRepo.create({
            name: dto.name,
            email: dto.email,
            phone: dto.phone,
            password: hashedPassword,
            refreshToken: null,
            roleId: studentRole.id,
        })

        const saved = await this.studentRepo.save(newStudent);
        return toStudentResponse(saved);
    }

    async login(dto: LoginDto) {
        let account: Admin | Student | null = await this.adminRepo.findOneBy({ email: dto.email });
        let isStudent = false;

        if (!account) {
            account = await this.studentRepo.findOneBy({email: dto.email});
            isStudent = true;
        }

        if (!account || !(await bcrypt.compare(dto.password, account.password))) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const permissions = account.role.permissions.map((p) => p.name);
        const payload = {
            sub: account.id,
            email: account.email,
            role: account.role.name,
            permissions,
        };

        const accessToken = await this.jwtService.signAsync(payload, { expiresIn: '15m' });


        const refreshToken = await this.jwtService.signAsync(
            {sub: account.id, email: account.email, role: account.role.name, type: 'refresh'},
            { expiresIn: '7d', jwtid: randomUUID() },
        )

        account.refreshToken = refreshToken;
        if(isStudent) {
            await this.studentRepo.save(account as Student);
        } else {
            await this.adminRepo.save(account as Admin);
        }

        return {
            accessToken,
            refreshToken,
            user: {
                id: account.id,
                name: account.name,
                email: account.email,
                role: account.role.name,
                permissions,
            }
        }
    }

    async refresh(refreshToken?: string) {
        if (!refreshToken) {
            throw new UnauthorizedException('Refresh token is required');
        }

        let decoded: { sub: number; email: string; role: string };
        try {
            decoded = await this.jwtService.verifyAsync(refreshToken);
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }

        const account = 
            decoded.role === 'admin'
                ? await this.adminRepo.findOneBy({ id: decoded.sub })
                : await this.studentRepo.findOneBy({ id: decoded.sub });


        if (!account || !account.refreshToken || account.refreshToken !== refreshToken)
        {
            throw new UnauthorizedException('Refresh tokn is no longer active');
        }

        const permissions = account.role.permissions.map((p) => p.name);
        const accessToken = await this.jwtService.signAsync({
            sub: account.id,
            email: account.email,
            role: account.role.name,
            permissions
        },
        {expiresIn: '15m'},
    )

    return { accessToken };
    }

    async logout(currentUser: {sub: number; role: string}): Promise <void> {
        if (currentUser.role === 'admin') {
            await this.adminRepo.update({ id: currentUser.sub }, { refreshToken: null });
        } else {
            await this.studentRepo.update({ id: currentUser.sub }, {refreshToken: null});
        }
    }

}

