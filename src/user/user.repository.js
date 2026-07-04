import databaseManager from '../database/database.manager.js';

export default class UserRepository {
  static async findUserById(userId) {
    const user = await databaseManager.sql`SELECT * FROM users WHERE id = ${userId}`;
    return user[0];
  }
}
