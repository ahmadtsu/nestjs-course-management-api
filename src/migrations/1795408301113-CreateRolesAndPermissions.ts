import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRolesAndPermissions1795408301113 implements MigrationInterface {
    name = 'CreateRolesAndPermissions1795408301113';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "permission" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                CONSTRAINT "UQ_permission_name" UNIQUE ("name"),
                CONSTRAINT "PK_permission_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "role" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                CONSTRAINT "UQ_role_name" UNIQUE ("name"),
                CONSTRAINT "PK_role_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "role_permissions_permission" (
                "roleId" integer NOT NULL,
                "permissionId" integer NOT NULL,
                CONSTRAINT "PK_role_permissions_permission" PRIMARY KEY ("roleId", "permissionId")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_role_permissions_roleId"
            ON "role_permissions_permission" ("roleId")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_role_permissions_permissionId"
            ON "role_permissions_permission" ("permissionId")
        `);

        await queryRunner.query(`
            ALTER TABLE "role_permissions_permission"
            ADD CONSTRAINT "FK_role_permissions_roleId"
            FOREIGN KEY ("roleId") REFERENCES "role"("id")
            ON DELETE CASCADE ON UPDATE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "role_permissions_permission"
            ADD CONSTRAINT "FK_role_permissions_permissionId"
            FOREIGN KEY ("permissionId") REFERENCES "permission"("id")
            ON DELETE CASCADE ON UPDATE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "role_permissions_permission"
            DROP CONSTRAINT "FK_role_permissions_permissionId"
        `);
        await queryRunner.query(`
            ALTER TABLE "role_permissions_permission"
            DROP CONSTRAINT "FK_role_permissions_roleId"
        `);
        await queryRunner.query(`DROP INDEX "public"."IDX_role_permissions_permissionId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_role_permissions_roleId"`);
        await queryRunner.query(`DROP TABLE "role_permissions_permission"`);
        await queryRunner.query(`DROP TABLE "role"`);
        await queryRunner.query(`DROP TABLE "permission"`);
    }
}
