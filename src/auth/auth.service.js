import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import AuthRepository from './auth.repository.js';

export default class AuthService {

  static async register(email, password) {

    const existingUser = await AuthRepository.findUserByemail(email);
    if (existingUser.length > 0) {
      throw new Error("Email already exists");
    }

    const passwordHash = await bcrypt.hash(prehash(password), 10); // ✅ nunca > 72 bytes
    const newUser = await AuthRepository.createUser(email, passwordHash);
    return newUser;
  }

  static async login(email, password) {
    const user = await AuthRepository.findUserByemail(email);
    if (user.length === 0) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(prehash(password), user[0].passwordHash);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    return user[0];
  }

}

function prehash(password) {
  return crypto.createHash("sha256").update(password).digest("hex"); // 64 bytes, siempre
}
