import databaseManager from '../database/database.manager.js';

export default class HealthRepository {
  static async getHealthDatabase() {
    try {
      const result = await databaseManager.sql`SELECT 1`;
      return result.length === 1;
    } catch (error) {
      console.error("Database connection error:", error);
      throw new Error("Database connection failed");
    }
  }
}
