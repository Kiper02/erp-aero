import { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import { asyncLocalStorage, logger } from "../lib/logger";

const colorizeMethod = (method: string) => {
  const methods: { [key: string]: string } = {
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    DELETE: "DELETE",
    PATCH: "PATCH",
  };
  return methods[method.toUpperCase()] || method;
};

const logResponse = (
  requestId: string,
  method: string,
  url: string,
  statusCode: number,
  contentLength: string | null,
  responseTime: number,
  userAgent: string,
) => {
  const statusCategory = Math.floor(statusCode / 100);
  let logLevel: "debug" | "info" | "warn" | "error";
  let symbol: string;

  switch (statusCategory) {
    case 2:
      logLevel = "info";
      symbol = "✓";
      break;
    case 3:
      logLevel = "info";
      symbol = "↳";
      break;
    case 4:
      logLevel = "warn";
      symbol = "✗";
      break;
    case 5:
      logLevel = "error";
      symbol = "💥";
      break;
    default:
      logLevel = "info";
      symbol = "?";
  }

  logger[logLevel]({
    msg: `${symbol} REQUEST END`,
    data: {
      requestId,
      method: colorizeMethod(method),
      url,
      statusCode,
      responseTime: `${responseTime}ms`,
      contentLength: contentLength || "0",
      userAgent:
        userAgent.substring(0, 30) + (userAgent.length > 30 ? "..." : ""),
    },
  });
};

const requestLoggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const requestId = req.headers["x-request-id"] || uuidv4();
  const { method, originalUrl, headers, query, params } = req;
  const userAgent = req.get("user-agent") || "";
  const startTime = Date.now();

  logger.debug({
    msg: "→ REQUEST START",
    data: {
      requestId,
      method: colorizeMethod(method),
      url: originalUrl,
      userAgent:
        userAgent.substring(0, 50) + (userAgent.length > 50 ? "..." : ""),
    },
  });

  res.on("error", (error) => {
    logger.error({
      msg: "💥 REQUEST ERROR",
      data: {
        requestId,
        method: colorizeMethod(method),
        url: originalUrl,
        error: error.message,
        stack: process.env.NODE_ENV !== "production" ? error.stack : undefined,
      },
    });
  });

  res.on("finish", () => {
    const { statusCode } = res;
    const contentLength = res.get("content-length") ?? null;
    const responseTime = Date.now() - startTime;

    logResponse(
      requestId as string,
      method,
      originalUrl,
      statusCode,
      contentLength,
      responseTime,
      userAgent,
    );
  });

  asyncLocalStorage.run({ requestId: requestId as string }, () => {
    next();
  });
};

export default requestLoggerMiddleware;
