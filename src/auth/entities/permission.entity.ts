import { Entity, PrimaryGeneratedColumn , Column } from 'typeorm';


@Entity()
export class Permission {
    @PrimaryGeneratedColumn()
    id: number;

    // stores values like course:create etc.
    @Column({unique: true})
    name: string;
}

