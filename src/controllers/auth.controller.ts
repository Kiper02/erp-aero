import { logger } from "../lib/logger.js";
import { prisma } from "../lib/prisma.js";
import userService from "../services/user.service.js";
import sessionService from "../services/session.service.js";
import { verify as verifyHash } from "argon2";
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../lib/error.js";
import { catchAsync } from "../utils/catch-async.js";
import responseHelper from "../helpers/response-helper.js";

class AuthController {
  public signUp = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id, password } = req.body;
      const userAgent = req.get("User-Agent") || "";
      const deviceId = (req.headers["x-device-id"] as string) || "web";
      const ipAddress = req.ip;

      logger.debug({
        msg: "Начало регистрации пользователя",
        data: { id, deviceId },
      });

      const existingUser = await prisma.user.findFirst({
        where: { id },
      });

      if (existingUser) {
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id);
        logger.debug({ msg: "Пользователь уже существует" });
        return responseHelper.response409(
          res,
          `Пользователь с таким ${isEmail ? "email" : "phone"} уже существует`,
        );
      }

      logger.debug({ msg: "Начало создания пользователя" });

      const user = await userService.create({ id, password });
      logger.debug({
        msg: "Пользователь создан",
        data: { id: user.id },
      });

      const { accessToken, refreshToken } = await sessionService.createSession(
        user.id,
        deviceId,
        userAgent,
        ipAddress,
      );

      return responseHelper.response200(res, {
        accessToken,
        refreshToken,
        userId: user.id,
      });
    },
  );

  public signIn = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id, password } = req.body;
      const userAgent = req.get("User-Agent") || "";
      const deviceId = (req.headers["x-device-id"] as string) || "web";
      const ipAddress = req.ip;

      logger.debug({
        msg: "Начало авторизации пользователя",
        data: { id, deviceId },
      });

      const user = await userService.findById(id);
      if (!user) {
        return responseHelper.notFoundException(
          res,
          "Не удалось найти пользователя",
        );
      }

      const isValid = await verifyHash(user.password, password);
      if (!isValid) {
        throw ApiError.badRequest("Неверный пароль");
      }

      const { accessToken, refreshToken } = await sessionService.createSession(
        user.id,
        deviceId,
        userAgent,
        ipAddress,
      );

      return responseHelper.response200(res, {
        accessToken,
        refreshToken,
        userId: user.id,
      });
    },
  );

  public refresh = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const { refreshToken } = req.body;
      const userAgent = req.get("User-Agent") || "";
      const ipAddress = req.ip;

      logger.debug({
        msg: "Начало обновления токена",
      });

      const tokens = await sessionService.refreshSession(
        refreshToken,
        userAgent,
        ipAddress,
      );

      return responseHelper.response200(res, tokens);
    },
  );

  public logout = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = (req as any).userId;
      const deviceId = (req.headers["x-device-id"] as string) || "web";

      await sessionService.revokeSession(userId, deviceId);

      return res.status(200).json({ message: "Вы успешно вышли из системы" });
    },
  );

  public logoutAll = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = (req as any).userId;

      await sessionService.revokeAllSessions(userId);

      return responseHelper.response200(res, {
        message: "Вы вышли со всех устройств",
      });
    },
  );

  public info = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = (req as any).userId;

      const user = await userService.findById(userId);
      if (!user) {
        return responseHelper.notFoundException(res, "Пользователь не найден");
      }

      const { id } = user;
      return responseHelper.response200(res, { id });
    },
  );
}

const authController = new AuthController();
export default authController;
