import multer from "multer";
import { Request } from "express";
import { logger } from "../lib/logger.js";

const storage = multer.memoryStorage();

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    logger.warn({
      msg: "Попытка загрузки запрещенного типа файла",
      mimetype: file.mimetype,
      filename: file.originalname,
    });
    cb(new Error("Invalid file type"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

export const singleUpload = upload.single("file");
export const arrayUpload = upload.array("files", 10);
export const fieldsUpload = upload.fields([
  { name: "file", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

export const handleUploadError = (
  err: any,
  req: Request,
  res: any,
  next: any,
) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Размер файла слишком велик. Максимальный размер - 10 МБ",
      });
    }
    return res.status(400).json({
      message: err.message,
    });
  }
  next(err);
};
