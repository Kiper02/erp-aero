import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../utils/catch-async.js";
import fileService from "../services/file.service.js";
import responseHelper from "../helpers/response-helper.js";

class FileController {
  public upload = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      if (!req.file) {
        return responseHelper.badRequest(res, "Не удалось получить файл");
      }

      const { originalname, buffer, mimetype, size } = req.file;

      const file = await fileService.createFile({
        originalName: originalname,
        buffer,
        mimetype,
        size,
      });

      return responseHelper.response200(res, {
        id: file.id,
        name: file.name,
        ext: file.ext,
        mimeType: file.mimeType,
        size: file.size,
        uploadedAt: file.createdAt,
      });
    },
  );

  public list = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.list_size as string) || 10;

      const result = await fileService.getFiles({ page, limit });

      return responseHelper.response200(res, {
        files: result.files,
        meta: result.meta,
      });
    },
  );

  public getFileInfo = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const fileId = req.params.id as string;

      const file = await fileService.getFile(fileId);

      return responseHelper.response200(res, {
        data: {
          id: file.id,
          name: file.name,
          ext: file.ext,
          mimeType: file.mimeType,
          size: file.size,
          uploadedAt: file.createdAt,
          updatedAt: file.updatedAt,
        },
      });
    },
  );

  public download = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const fileId = req.params.id as string;

      const fileData = await fileService.getDownloadData(fileId);
      res.setHeader("Content-Type", fileData.mimetype);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${encodeURIComponent(fileData.filename)}"`,
      );
      res.setHeader("Content-Length", fileData.size.toString());

      return res.send(fileData.buffer);
    },
  );

  public update = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const fileId = req.params.id as string;

      if (!req.file) {
        return responseHelper.badRequest(res, "Новый файл не был загружен");
      }

      const { originalname, buffer, mimetype, size } = req.file;

      const updatedFile = await fileService.updateFile({
        fileId,
        originalName: originalname,
        buffer,
        mimetype,
        size,
      });

      return responseHelper.response200(res, {
        id: updatedFile.id,
        name: updatedFile.name,
        ext: updatedFile.ext,
        mimeType: updatedFile.mimeType,
        size: updatedFile.size,
        updatedAt: updatedFile.updatedAt,
      });
    },
  );

  public delete = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = (req as any).userId;
      const fileId = req.params.id as string;

      await fileService.deleteFile(fileId, userId);

      return responseHelper.response200(res, {
        message: "Файл успешно удален",
      });
    },
  );
}

const fileController = new FileController();
export default fileController;
