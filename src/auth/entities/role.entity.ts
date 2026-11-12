import { Entity , PrimaryGeneratedColumn , Column , ManyToMany, JoinTable } from 'typeorm';
import { Permission } from './permission.entity.js';


@Entity()
export class Role {
    @PrimaryGeneratedColumn()
    id: number;

    // values like admin / student etc.
    @Column({ unique: true })
    name: string;

    @ManyToMany(() => Permission, {eager: true})
    @JoinTable()
    permissions: Permission[];
}