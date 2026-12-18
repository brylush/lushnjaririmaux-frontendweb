import {
  MySqlContainer,
  type StartedMySqlContainer,
} from '@testcontainers/mysql';
import { execSync } from 'child_process';

declare global {
  var mySQLContainer: StartedMySqlContainer;
}

export default async () => {
  console.log('🚢 Pulling and starting MySQL container');
  const container = await new MySqlContainer('mysql:8.0').start();
  // zoals in .env: mysql2 weigert anders het wachtwoord op een verse MySQL 8-databank
  process.env.DATABASE_URL = `${container.getConnectionUri()}?allowPublicKeyRetrieval=true`;
  globalThis.mySQLContainer = container;
  console.log('✅ MySQL container started');

  console.log('⏳ Running migrations...');
  execSync('pnpm db:migrate');
  console.log('✅ Migrations completed!');
};
