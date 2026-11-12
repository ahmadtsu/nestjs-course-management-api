import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { Role } from '../../auth/entities/role.entity.js';


@Entity()
export class Student {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column({ unique: true })
    phone: string;

    @Column()
    password: string;

    @Column({ type: 'text', nullable: true, default: null })
    refereshToken: string | null;

    @Column()
    roleId: number;

    @ManyToMany(() => Role, { eager: true })
    @JoinColumn({ name: 'roleId' })
    role: Role;

    @CreateDateColumn()
    createdAt: Date;
}
