import { type Kysely, sql } from 'kysely';

export default {
  async up(db: Kysely<any>): Promise<void> {
    /**
     * Create base extensions
     */
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`.execute(db);

    /**
     * User table
     */
    await db.schema
      .createTable('user')
      .addColumn('id', 'uuid', (col) =>
        col.primaryKey().defaultTo(sql`gen_random_uuid()`)
      )
      .addColumn('fb_id', 'varchar', (col) => col.unique().notNull())
      .addColumn('email', 'varchar', (col) => col.unique().notNull())
      .addColumn('username', 'varchar')
      .addColumn('delete_scheduled', 'timestamptz')
      .addColumn('created_at', 'timestamptz', (col) =>
        col.defaultTo(sql`now()`).notNull()
      )
      .addColumn('created_by', 'varchar', (col) => col.notNull())
      .addColumn('modified_at', 'timestamptz')
      .addColumn('modified_by', 'varchar')
      .execute();

    await sql`CREATE UNIQUE INDEX user_username_unique ON "user" (username) WHERE is_registered = true;`.execute(db);
  },
  async down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable('user').execute();
  }
};
