import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { ENVIRONMENT, SECRETS_MANAGER_DB_SECRET } from 'src/config/constants';

type SecretsManagerCache = {
  databaseCredentials?: {
    username: string
    password: string
  }
};

class SecretsManager {
  private readonly client: SecretsManagerClient;
  private readonly cache: SecretsManagerCache;

  constructor() {
    this.client = new SecretsManagerClient({
      region: process.env.AWS_REGION
    });
    this.cache = {};
  }

  async getValue(name: string): Promise<Record<string, string>> {
    const secretCommand = new GetSecretValueCommand({
      SecretId: name
    });
    const { SecretString } = await this.client.send(secretCommand);
    return JSON.parse(SecretString ?? '{}');
  }

  async getDatabaseValue(): Promise<SecretsManagerCache['databaseCredentials']> {
    /** For serverless-offline */
    if (process.env.IS_OFFLINE != null || ENVIRONMENT === 'dev') {
      return { username: 'postgres', password: 'postgres' };
    }

    if (this.cache.databaseCredentials != null) {
      return this.cache.databaseCredentials;
    }

    const secretCommand = new GetSecretValueCommand({
      SecretId: SECRETS_MANAGER_DB_SECRET
    });
    const { SecretString } = await this.client.send(secretCommand);
    const parsedSecrets: SecretsManagerCache['databaseCredentials'] = JSON.parse(SecretString ?? '{}');
    this.cache.databaseCredentials = parsedSecrets;
    process.env.DB_PASSWORD = parsedSecrets?.password;
    process.env.DB_USER = parsedSecrets?.username;
    return parsedSecrets;
  }
}

/** Export instance */
const secretsManager = new SecretsManager();
export { secretsManager };
