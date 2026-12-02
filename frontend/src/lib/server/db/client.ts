import { Pool, PoolClient, QueryResult, QueryResultRow } from '@neondatabase/serverless';

let poolInstance: Pool | null = null;

export function _setTestDbPool(pool: Pool | null): void {
  poolInstance = pool;
}

export function getDbPool(): Pool {
  if (!poolInstance) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not configured.');
    }
    poolInstance = new Pool({ connectionString });
  }
  return poolInstance;
}

export function getMigrationDbPool(): Pool {
  const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL_UNPOOLED (or DATABASE_URL) environment variable is not configured.');
  }
  return new Pool({ connectionString });
}

export async function query<T extends QueryResultRow = any>(
  text: string,
  params: any[] = []
): Promise<QueryResult<T>> {
  const pool = getDbPool();
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
  poolOverride?: Pool
): Promise<T> {
  const pool = poolOverride || getDbPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
