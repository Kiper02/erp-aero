import jwt from "jsonwebtoken";
import configService from "../utils/config.js";
import { logger } from "../lib/logger.js";

class Token {
  public generateTokens(userId: string) {
    try {
      logger.debug({
        msg: "Генерация токенов",
        data: { userId },
      });

      const tokenSecret = configService.getOrThrow("JWT_TOKEN_SECRET");

      const data = { userId };
      const accessToken = jwt.sign(data, tokenSecret, {
        expiresIn: "10m",
      });

      const refreshToken = jwt.sign(data, tokenSecret, {
        expiresIn: "7d",
      });

      return { accessToken, refreshToken };
    } catch (error) {
      logger.error({
        msg: "Ошибка при генерации токенов",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { userId },
      });
      throw error;
    }
  }
}

const tokenService = new Token();
export default tokenService;
