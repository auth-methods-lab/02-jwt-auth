import { Router } from 'express';
import UserController from './user.controller.js';
import AuthMiddleware from '../auth/auth.middleware.js';

const router = Router();

router.post('/me', AuthMiddleware.validateToken, UserController.getUserInfo);

export default router;
