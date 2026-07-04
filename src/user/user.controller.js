import UserService from './user.service.js';

export default class UserController {
  static async getUserInfo(req, res) {
    try {
      const userId = req.user.id;
      const user = await UserService.findUserById(userId);

      if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      res.json({ id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt });
    } catch (error) {
      console.error('Error al obtener la información del usuario:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
}
