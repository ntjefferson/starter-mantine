import { parseArgs } from 'node:util';
import * as fs from 'fs';
import dayjs from 'dayjs';

const { values: { migrationName } } = parseArgs({
  options: {
    migrationName: {
      type: 'string',
      short: 'm'
    }
  }
});

if (migrationName == null) {
  throw new Error('migrationName is a required argument.');
}

const timestamp = dayjs().format('YYYYMMDDHHmmss');

const filename = `_${timestamp}_${migrationName}.ts`;

const fileContents = `
import { type Kysely } from 'kysely';

export default {
  async up(db: Kysely<any>): Promise<void> {
    // migration here
  },
  async down(db: Kysely<any>): Promise<void> {
    // migration down here
  }
};
`;
fs.writeFile(`src/database/migrations/${filename}`, fileContents, (err) => {
  if (err != null) {
    console.error('Error creating migration file: ', err);
  } else {
    console.log(`Finished creating ${filename}`);
  }
});
