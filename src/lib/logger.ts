import pino from "pino";
import path from "path";
import { AsyncLocalStorage } from "async_hooks";

const isProduction = process.env.NODE_ENV === "production";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  transport: isProduction
    ? {
        target: "pino/file",
        options: {
          destination: path.join(process.cwd(), "logs", "app.log"),
          mkdir: true,
        },
      }
    : {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname",
        },
      },
  base: {
    service: process.env.SERVICE_NAME || "express-app",
    environment: process.env.NODE_ENV || "development",
  },
  serializers: {
    error: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
});

export const log = {
  debug: (message: string, data?: any) => logger.debug(data, message),
  info: (message: string, data?: any) => logger.info(data, message),
  warn: (message: string, data?: any) => logger.warn(data, message),
  error: (message: string, data?: any) => logger.error(data, message),
  fatal: (message: string, data?: any) => logger.fatal(data, message),
};

export const asyncLocalStorage = new AsyncLocalStorage<{ requestId: string }>();
