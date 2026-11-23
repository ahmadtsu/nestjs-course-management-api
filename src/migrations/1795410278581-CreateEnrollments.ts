import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateEnrollments1795410278581 implements MigrationInterface {
    name = 'CreateEnrollments1795410278581';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE "public"."enrollment_status_enum" AS ENUM('ACTIVE', 'CANCELLED')
        `);

        await queryRunner.query(`
            CREATE TABLE "enrollment" (
                "id" SERIAL NOT NULL,
                "studentId" integer NOT NULL,
                "courseId" integer NOT NULL,
                "status" "public"."enrollment_status_enum" NOT NULL DEFAULT 'ACTIVE',
                "priceAtEnrollment" double precision NOT NULL,
                "enrolledAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_enrollment_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_enrollment_courseId"
            ON "enrollment" ("courseId")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_enrollment_student_course"
            ON "enrollment" ("studentId", "courseId")
        `);

        await queryRunner.query(`
            ALTER TABLE "enrollment"
            ADD CONSTRAINT "FK_enrollment_studentId"
            FOREIGN KEY ("studentId") REFERENCES "student"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "enrollment"
            ADD CONSTRAINT "FK_enrollment_courseId"
            FOREIGN KEY ("courseId") REFERENCES "course"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "enrollment"
            DROP CONSTRAINT "FK_enrollment_courseId"
        `);
        await queryRunner.query(`
            ALTER TABLE "enrollment"
            DROP CONSTRAINT "FK_enrollment_studentId"
        `);
        await queryRunner.query(`DROP INDEX "public"."IDX_enrollment_student_course"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_enrollment_courseId"`);
        await queryRunner.query(`DROP TABLE "enrollment"`);
        await queryRunner.query(`DROP TYPE "public"."enrollment_status_enum"`);
    }
}
