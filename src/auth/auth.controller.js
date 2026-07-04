import AuthService from './auth.service.js';
import AuthSchema from './auth.schema.js';
import jsonwebtoken from 'jsonwebtoken';

export default class AuthController {

  static async register(req, res) {
    try {
      const { email, password } = req.body;
      const validationResult = AuthSchema.validateRegister({ email, password });

      if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error });
      }

      const user = await AuthService.register(email, password);
      res.status(201).json({ message: 'Usuario registrado exitosamente', user });

    } catch (error) {

      if (error.message === "Email already exists") {
        return res.status(400).json({ error: 'El correo electrónico ya está registrado' });
      }

      console.error('[AuthController] Error en register:', error.message);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const validationResult = AuthSchema.validateLogin({ email, password });

      if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error });
      }

      const user = await AuthService.login(email, password);
      const accessToken = jsonwebtoken.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ message: 'Login exitoso', user: { id: user.id, email: user.email }, accessToken });

    } catch (error) {
      if (error.message === "Invalid credentials") {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      console.error('[AuthController] Error en login:', error.message);
      res.status(500).json({ error: 'Error interno del servidor' });
    }

  }

  static async logout(req, res) {
    // El logout en JWT generalmente se maneja en el cliente eliminando el token almacenado.
    // Aquí simplemente respondemos con un mensaje de éxito.
    return res.status(200).json({ message: "Logout successful" });
  }

}
