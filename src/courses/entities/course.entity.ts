import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn} from "typeorm";


export enum enDiscountType {
    NONE = 'NONE',
    PERCENTAGE = 'PERCENTAGE',
    FIXED = 'FIXED'
}

@Entity()
export class Course {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column( { type: 'text', nullable: true} )
    description: string;

    @Column( { type: 'float' } )
    price: number;

    @Column({ enum: enDiscountType,  default: enDiscountType.NONE , nullable: true})
    discountType: enDiscountType;

    @Column({ type: 'float', default: 0 , nullable: true})
    discountValue: number;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
