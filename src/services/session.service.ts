import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { hash, verify } from "argon2";
import jwt from "jsonwebtoken";
import configService from "../utils/config.js";
import { ApiError } from "../lib/error.js";

class SessionService {
  private readonly ACCESS_TOKEN_EXPIRES_IN = "10m";
  private readonly REFRESH_TOKEN_EXPIRES_IN = "7d";

  public async createSession(
    userId: string,
    deviceId: string,
    userAgent: string,
    ipAddress?: string,
  ) {
    try {
      logger.debug({
        msg: "Создание сессии",
        data: { userId, deviceId },
      });
      const tokenSecret = configService.getOrThrow("JWT_TOKEN_SECRET");

      const accessToken = jwt.sign({ userId }, tokenSecret, {
        expiresIn: this.ACCESS_TOKEN_EXPIRES_IN,
      });

      const refreshToken = jwt.sign({ userId, deviceId }, tokenSecret, {
        expiresIn: this.REFRESH_TOKEN_EXPIRES_IN,
      });

      const refreshTokenHash = await hash(refreshToken);
      const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const session = await prisma.session.upsert({
        where: {
          userId_deviceId: {
            userId,
            deviceId,
          },
        },
        update: {
          refreshTokenHash,
          refreshExpiresAt,
          userAgent,
          ipAddress,
          isRevoked: false,
        },
        create: {
          userId,
          deviceId,
          refreshTokenHash,
          refreshExpiresAt,
          userAgent,
          ipAddress,
        },
      });

      logger.debug({
        msg: "Сессия создана",
        data: { userId, deviceId, sessionId: session.id },
      });

      return {
        accessToken,
        refreshToken,
        sessionId: session.id,
      };
    } catch (error) {
      logger.error({
        msg: "Ошибка при создании сессии",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { userId, deviceId },
      });
      throw error;
    }
  }

  public async refreshSession(
    refreshToken: string,
    userAgent: string,
    ipAddress?: string,
  ) {
    try {
      logger.debug({
        msg: "Обновление сессии",
      });

      const tokenSecret = configService.getOrThrow("JWT_TOKEN_SECRET");
      const decoded = jwt.verify(refreshToken, tokenSecret) as {
        userId: string;
        deviceId: string;
      };

      const { userId, deviceId } = decoded;

      const session = await prisma.session.findUnique({
        where: {
          userId_deviceId: {
            userId,
            deviceId,
          },
        },
      });

      if (!session) {
        throw ApiError.notFoundException("Сессия не найдена");
      }

      if (session.isRevoked) {
        throw ApiError.unauthorizedException("Сессия отозвана");
      }

      if (session.refreshExpiresAt < new Date()) {
        throw ApiError.unauthorizedException("Refresh токен истек");
      }

      const isValid = await verify(session.refreshTokenHash, refreshToken);
      if (!isValid) {
        throw ApiError.unauthorizedException("Невалидный refresh токен");
      }

      const newAccessToken = jwt.sign({ userId }, tokenSecret, {
        expiresIn: this.ACCESS_TOKEN_EXPIRES_IN,
      });

      const newRefreshToken = jwt.sign({ userId, deviceId }, tokenSecret, {
        expiresIn: this.REFRESH_TOKEN_EXPIRES_IN,
      });

      const newRefreshTokenHash = await hash(newRefreshToken);
      const newRefreshExpiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000,
      );

      await prisma.session.update({
        where: {
          userId_deviceId: {
            userId,
            deviceId,
          },
        },
        data: {
          refreshTokenHash: newRefreshTokenHash,
          refreshExpiresAt: newRefreshExpiresAt,
          userAgent,
          ipAddress,
        },
      });

      logger.debug({
        msg: "Сессия обновлена",
        data: { userId, deviceId },
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      logger.error({
        msg: "Ошибка при обновлении сессии",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  public async revokeSession(userId: string, deviceId: string) {
    try {
      logger.debug({
        msg: "Отзыв сессии",
        data: { userId, deviceId },
      });

      await prisma.session.updateMany({
        where: {
          userId,
          deviceId,
        },
        data: {
          isRevoked: true,
        },
      });

      logger.debug({
        msg: "Сессия отозвана",
        data: { userId, deviceId },
      });
    } catch (error) {
      logger.error({
        msg: "Ошибка при отзыве сессии",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { userId, deviceId },
      });
      throw error;
    }
  }

  public async revokeAllSessions(userId: string) {
    try {
      logger.debug({
        msg: "Отзыв всех сессий",
        data: { userId },
      });

      await prisma.session.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });

      logger.debug({
        msg: "Все сессии отозваны",
        data: { userId },
      });
    } catch (error) {
      logger.error({
        msg: "Ошибка при отзыве всех сессий",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { userId },
      });
      throw error;
    }
  }

  public verifyAccessToken(accessToken: string) {
    try {
      const tokenSecret = configService.getOrThrow("JWT_TOKEN_SECRET");
      const decoded = jwt.verify(accessToken, tokenSecret) as {
        userId: string;
      };

      return decoded.userId;
    } catch (error) {
      logger.error({
        msg: "Ошибка при проверке access токена",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  public async getUserSessions(userId: string) {
    try {
      const sessions = await prisma.session.findMany({
        where: {
          userId,
          isRevoked: false,
          refreshExpiresAt: { gt: new Date() },
        },
        select: {
          id: true,
          deviceId: true,
          userAgent: true,
          ipAddress: true,
          createdAt: true,
          refreshExpiresAt: true,
        },
      });

      return sessions;
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении сессий пользователя",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { userId },
      });
      throw error;
    }
  }
}

const sessionService = new SessionService();
export default sessionService;
