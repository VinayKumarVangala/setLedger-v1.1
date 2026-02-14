import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserTable1700000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE "users" (
        "user_uuid" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" character varying(32) NOT NULL,
        "org_id" character varying(16) NOT NULL,
        "member_sequence" integer NOT NULL,
        "username" character varying(50) NOT NULL,
        "email" character varying(255) NOT NULL,
        "password_hash" character varying(255) NOT NULL,
        "totp_secret_encrypted" character varying(255),
        "backup_codes_encrypted" text array NOT NULL DEFAULT '{}',
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_97672ac88f789774ddb1072a0e9" UNIQUE ("email"),
        CONSTRAINT "UQ_a1895a940428ad74e9089204001" UNIQUE ("user_id"),
        CONSTRAINT "PK_97672ac88f789774ddb1072a0e9" PRIMARY KEY ("user_uuid")
      )
    `);

        await queryRunner.query(
            `CREATE UNIQUE INDEX "IDX_a1895a940428ad74e9089204001" ON "users" ("user_id")`
        );
        await queryRunner.query(`CREATE INDEX "IDX_e12875dfb3b1d92d7d7c5377e2" ON "users" ("org_id")`);
        await queryRunner.query(
            `CREATE UNIQUE INDEX "IDX_78a916140d7885cc0a2046db98" ON "users" ("username", "org_id")`
        );
        await queryRunner.query(
            `CREATE UNIQUE INDEX "IDX_97672ac88f789774ddb1072a0e9" ON "users" ("email")`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_97672ac88f789774ddb1072a0e9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_78a916140d7885cc0a2046db98"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e12875dfb3b1d92d7d7c5377e2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a1895a940428ad74e9089204001"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
