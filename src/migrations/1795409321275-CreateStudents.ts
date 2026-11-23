import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateStudents1795409321275 implements MigrationInterface {
    name = 'CreateStudents1795409321275';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "student" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "email" character varying NOT NULL,
                "phone" character varying NOT NULL,
                "password" character varying NOT NULL,
                "refreshToken" text,
                "roleId" integer NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_student_email" UNIQUE ("email"),
                CONSTRAINT "UQ_student_phone" UNIQUE ("phone"),
                CONSTRAINT "PK_student_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_student_email"
            ON "student" ("email")
        `);

        await queryRunner.query(`
            ALTER TABLE "student"
            ADD CONSTRAINT "FK_student_roleId"
            FOREIGN KEY ("roleId") REFERENCES "role"("id")
            ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "student"
            DROP CONSTRAINT "FK_student_roleId"
        `);
        await queryRunner.query(`DROP INDEX "public"."IDX_student_email"`);
        await queryRunner.query(`DROP TABLE "student"`);
    }
}
