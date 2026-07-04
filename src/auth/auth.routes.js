import { Router } from 'express';
import AuthController from './auth.controller.js';
import AuthMiddleware from './auth.middleware.js';

const router = Router();

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', AuthMiddleware.validateToken, AuthController.logout);

export default router;
