import databaseManager from '../database/database.manager.js';

export default class AuthRepository {

  static async findUserByemail(email) {
    const user = await databaseManager.sql`SELECT id, email, password_hash FROM users WHERE email = ${email}`;
    return user;
  }

  static async createUser(email, hashedPassword) {
    const newUser = await databaseManager.sql`INSERT INTO users (email, password_hash) VALUES (${email}, ${hashedPassword}) RETURNING id, email`;
    return newUser;
  }
}
