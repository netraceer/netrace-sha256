import { Sequelize } from 'sequelize';
import { getActiveDatabaseUrl } from '../config/env.js';

export const sequelize = new Sequelize(getActiveDatabaseUrl(), {
  dialect: 'postgres',
  // logging: false,
});

export async function connectToDatabase(): Promise<void> {
  await sequelize.authenticate();
}

export async function checkDatabaseHealth(): Promise<boolean> {
  await sequelize.query('SELECT 1');
  return true;
}
