import { Pool } from 'pg';
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely';
import { secretsManager } from 'src/utils/aws/SecretsManager';
import { DB_HOST, DB_NAME, DB_PORT } from 'src/config/constants';
import type {
  UserTable,
} from 'src/database/tables';

export interface Database {
  user: UserTable
}

export let db: Kysely<Database>;
export const createDbConnection = async (): Promise<boolean> => {
  const dbSecrets = await secretsManager.getDatabaseValue();
  const dialect = new PostgresDialect({
    pool: new Pool({
      database: DB_NAME,
      host: DB_HOST,
      password: dbSecrets?.password,
      port: Number(DB_PORT),
      user: dbSecrets?.username,
      max: 1
    })
  });

  db = new Kysely({ dialect, plugins: [new CamelCasePlugin()] });
  return true;
};
