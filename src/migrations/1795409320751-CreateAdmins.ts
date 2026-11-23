import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAdmins1795409320751 implements MigrationInterface {
    name = 'CreateAdmins1795409320751';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "admin" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "email" character varying NOT NULL,
                "password" character varying NOT NULL,
                "refreshToken" text,
                "roleId" integer NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_admin_email" UNIQUE ("email"),
                CONSTRAINT "PK_admin_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_admin_email"
            ON "admin" ("email")
        `);

        await queryRunner.query(`
            ALTER TABLE "admin"
            ADD CONSTRAINT "FK_admin_roleId"
            FOREIGN KEY ("roleId") REFERENCES "role"("id")
            ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "admin"
            DROP CONSTRAINT "FK_admin_roleId"
        `);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_email"`);
        await queryRunner.query(`DROP TABLE "admin"`);
    }
}
