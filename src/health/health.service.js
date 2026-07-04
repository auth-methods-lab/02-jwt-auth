import HealthRepository from './health.repository.js';
export default class HealthService {

  static async getHealth() {
    const databaseStatus = await HealthRepository.getHealthDatabase();
    return { httpServer: 'up', database: databaseStatus };
  }
}
