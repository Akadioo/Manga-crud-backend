import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixUserCascadeRelations1700000000000
  implements MigrationInterface
{
  name = 'FixUserCascadeRelations1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE orders
      DROP CONSTRAINT IF EXISTS "FK_orders_user",
      ADD CONSTRAINT "FK_orders_user"
      FOREIGN KEY ("user_id") REFERENCES "user"(id)
      ON DELETE CASCADE;
    `);

    await queryRunner.query(`
      ALTER TABLE addresses
      DROP CONSTRAINT IF EXISTS "FK_addresses_user",
      ADD CONSTRAINT "FK_addresses_user"
      FOREIGN KEY ("user_id") REFERENCES "user"(id)
      ON DELETE CASCADE;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE orders
      DROP CONSTRAINT IF EXISTS "FK_orders_user",
      ADD CONSTRAINT "FK_orders_user"
      FOREIGN KEY ("user_id") REFERENCES "user"(id);
    `);

    await queryRunner.query(`
      ALTER TABLE addresses
      DROP CONSTRAINT IF EXISTS "FK_addresses_user",
      ADD CONSTRAINT "FK_addresses_user"
      FOREIGN KEY ("user_id") REFERENCES "user"(id);
    `);
  }
}
