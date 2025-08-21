import { Router } from "express";
import * as userController from '../controllers/user.controllers.js';
import { body } from 'express-validator';
import * as authMiddlewarec from '../middleware/auth.middleware.js';

const router = Router();


router.post('/register',
    body('email').isEmail().withMessage('Email must be a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    userController.createUserController);

router.post('/login',
    body('email').isEmail().withMessage('Email must be a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 charactres long'),
    userController.loginController);

router.get('/profile', authMiddlewarec.authUser, userController.profileController);

router.get('/logout', authMiddlewarec.authUser, userController.logoutController);

router.get('/all', authMiddlewarec.authUser, userController.getAllUsersController);

export default router;