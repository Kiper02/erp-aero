import { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger.js";
import sessionService from "../services/session.service.js";
import { ApiError } from "../lib/error.js";

export const verifyAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw ApiError.unauthorizedException("Вы не авторизованы");
    }

    const token = authHeader.split(" ")[1];
    const userId = sessionService.verifyAccessToken(token);

    (req as any).userId = userId;

    logger.debug({
      msg: "Пользователь аутентифицирован",
      data: { userId },
    });

    next();
  } catch (error) {
    logger.error({
      msg: "Ошибка аутентификации",
      error: error instanceof Error ? error.message : "Unknown error",
    });
    next(ApiError.unauthorizedException("Недействителен или просрочен токен"));
  }
};
