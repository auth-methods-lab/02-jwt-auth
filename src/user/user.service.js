import UserRepository from './user.repository.js';
export default class UserService {
  static async findUserById(userId) {
    const user = await UserRepository.findUserById(userId);
    return user;
  }
}
