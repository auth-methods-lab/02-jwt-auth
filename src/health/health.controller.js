import HealthService from './health.service.js';

export default class HealthController {
  static async getHealth(req, res) {
    try {
      const health = await HealthService.getHealth();
      res.status(200).json(health);
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}
