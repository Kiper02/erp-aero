import { Router } from "express";
import authController from "../controllers/auth.controller.js";
import { verifyAuth } from "../middlewares/auth.middleware.js";
import {
  refreshValidation,
  signInValidation,
  signUpValidation,
} from "../schemas/auth.schema.js";

const router = Router();

/**
 * @swagger
 * /signup:
 *   post:
 *     summary: Регистрация нового пользователя
 *     description: Создает нового пользователя и возвращает токены доступа
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - password
 *             properties:
 *               id:
 *                 type: string
 *                 description: Email или номер телефона
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 description: Пароль (минимум 6 символов)
 *                 example: "password123"
 *     responses:
 *       201:
 *         description: Успешная регистрация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthTokens'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         description: Пользователь уже существует
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Пользователь с таким email уже существует"
 */
router.post("/signup", signUpValidation, (req, res, next) => {
  authController.signUp(req, res, next);
});

/**
 * @swagger
 * /signin:
 *   post:
 *     summary: Авторизация пользователя
 *     description: Аутентификация пользователя и возврат токенов
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - password
 *             properties:
 *               id:
 *                 type: string
 *                 description: Email или номер телефона
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 description: Пароль пользователя
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Успешная авторизация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthTokens'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         description: Неверные учетные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Неверный пароль"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post("/signin", signInValidation, (req, res, next) => {
  authController.signIn(req, res, next);
});

/**
 * @swagger
 * /signin/new_token:
 *   post:
 *     summary: Обновление токенов
 *     description: Обновление пары access и refresh токенов
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh токен для обновления
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Токены успешно обновлены
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post("/signin/new_token", refreshValidation, (req, res, next) => {
  authController.refresh(req, res, next);
});

/**
 * @swagger
 * /info:
 *   get:
 *     summary: Информация о пользователе
 *     description: Получение информации о текущем аутентифицированном пользователе
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Информация о пользователе
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "user@example.com"
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00Z"
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00Z"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get("/info", verifyAuth, (req, res, next) => {
  authController.info(req, res, next);
});

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Выход из системы
 *     description: Завершение текущей сессии пользователя
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *       - deviceIdHeader: []
 *     responses:
 *       200:
 *         description: Успешный выход
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Вы успешно вышли из системы"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post("/logout", verifyAuth, (req, res, next) => {
  authController.logout(req, res, next);
});

/**
 * @swagger
 * /logout/all:
 *   get:
 *     summary: Выход со всех устройств
 *     description: Завершение всех сессий пользователя на всех устройствах
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успешный выход со всех устройств
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Вы вышли со всех устройств"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get("/logout/all", verifyAuth, (req, res, next) => {
  authController.logoutAll(req, res, next);
});

export default router;
