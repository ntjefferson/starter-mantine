import { type Context } from 'aws-lambda';
import { type Migration, Migrator } from 'kysely';

import { createDbConnection, db } from 'src/database/createDbConnection';
import * as migrations from '../../database/migrations';
import { logger } from 'src/utils/logger';

/**
 * Custom provider to get migrations
 */
class MigrationProvider {
  async getMigrations(): Promise<Record<string, Migration>> {
    return migrations;
  }
}

export async function handler(event: { rollback?: boolean }, _awsContext: Context): Promise<void> {
  const { rollback } = event;

  /**
     * Creates a database connection
     */
  await createDbConnection();

  try {
    const migrator = new Migrator({
      db,
      provider: new MigrationProvider()
    });

    /** Rollback latest migration */
    if (rollback === true) {
      const { error, results } = await migrator.migrateDown();

      logger.info(`There are ${(results != null) ? results.length : 0} results`);
      results?.forEach((it) => {
        if (it.status === 'Success') {
          logger.info(`Rollback "${it.migrationName}" was executed successfully`);
        } else if (it.status === 'Error') {
          logger.error(`Failed to execute rollback "${it.migrationName}"`);
        }
      });

      if (error != null) {
        logger.error(error);
      }
    } else {
      /** Run latest migrations */
      const { error, results } = await migrator.migrateToLatest();

      logger.info(`There are ${(results != null) ? results.length : 0} results`);
      results?.forEach((it) => {
        if (it.status === 'Success') {
          logger.info(`Migration "${it.migrationName}" was executed successfully`);
        } else if (it.status === 'Error') {
          logger.error(`Failed to execute migration "${it.migrationName}"`);
        }
      });

      if (error != null) {
        logger.error(error);
      }
    }
  } catch (error) {
    logger.error({
      error
    }, 'Error running migration from dbMigrations lambda');
    throw error;
  } finally {
    await db.destroy();
  }
}
