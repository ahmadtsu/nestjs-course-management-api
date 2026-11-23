import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCourses1795410278117 implements MigrationInterface {
    name = 'CreateCourses1795410278117';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "course" (
                "id" SERIAL NOT NULL,
                "title" character varying NOT NULL,
                "description" text,
                "price" double precision NOT NULL,
                "discountType" character varying DEFAULT 'NONE',
                "discountValue" double precision DEFAULT '0',
                "isActive" boolean NOT NULL DEFAULT true,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_course_id" PRIMARY KEY ("id")
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "course"`);
    }
}
