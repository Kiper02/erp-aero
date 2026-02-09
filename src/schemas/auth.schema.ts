import Joi from "joi";
import { NextFunction, Request, Response } from "express";
import validation from "../middlewares/validation.middleware";

export const signUpSchema = Joi.object({
  id: Joi.string().required().messages({
    "string.empty": "Id обязателен",
    "any.required": "Id обязателен",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Пароль обязателен",
    "any.required": "Пароль обязателен",
  }),
});

export const signInSchema = Joi.object({
  id: Joi.string().required().messages({
    "string.empty": "Id обязателен",
    "any.required": "Id обязателен",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Пароль обязателен",
    "any.required": "Пароль обязателен",
  }),
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    "string.empty": "Refresh токен обязателен",
    "any.required": "Refresh токен обязателен",
  }),
});

export const signUpValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  validation(req, res, next, signUpSchema);
};

export const signInValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  validation(req, res, next, signInSchema);
};

export const refreshValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  validation(req, res, next, refreshSchema);
};
