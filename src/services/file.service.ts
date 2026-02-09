import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import storageService from "./storage.service.js";
import { ApiError } from "../lib/error.js";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { ICreateFileInput, IUpdateFileInput } from "../types/file.type.js";
import {
  IBaseSearchQuery,
  IPaginationMetaDto,
} from "../types/pagination-meta.type.js";

class FileService {
  public async createFile(data: ICreateFileInput) {
    const { originalName, buffer, mimetype, size } = data;

    try {
      const fileId = uuidv4();
      const extension = path.extname(originalName).toLowerCase();
      const fileName = path.basename(originalName, extension);
      const safeFileName = fileName.replace(/[^a-zA-Z0-9]/g, "_");
      const key = `${fileId}/${safeFileName}${extension}`;

      await storageService.upload(buffer, key, mimetype);

      const file = await prisma.file.create({
        data: {
          id: fileId,
          name: originalName,
          key,
          ext: extension.replace(".", ""),
          mimeType: mimetype,
          size,
        },
      });

      logger.debug({
        msg: "Файл создан",
        data: { fileId, key },
      });

      return file;
    } catch (error) {
      logger.error({
        msg: "Ошибка при создании файла",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { originalName },
      });
      throw error;
    }
  }

  public async getFile(fileId: string) {
    try {
      const file = await prisma.file.findFirst({
        where: {
          id: fileId,
        },
      });

      if (!file) {
        throw ApiError.notFoundException("Файл не найден");
      }

      return file;
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении файла",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { fileId },
      });
      throw error;
    }
  }

  public async getFiles(options: IBaseSearchQuery = {}) {
    try {
      const page = Number(options.page) || 1;
      const limit = Number(options.limit) || 10;
      const skip = (page - 1) * limit;

      const [files, totalCount] = await Promise.all([
        prisma.file.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
        prisma.file.count(),
      ]);

      const totalPages = Math.ceil(totalCount / limit);
      const meta: IPaginationMetaDto = {
        page,
        limit,
        total: totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };

      return {
        files,
        meta,
      };
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении списка файлов",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { options },
      });
      throw error;
    }
  }

  public async updateFile(data: IUpdateFileInput) {
    const { fileId, originalName, buffer, mimetype, size } = data;
    try {
      const existingFile = await this.getFile(fileId);
      if (!existingFile) {
        throw ApiError.notFoundException("Файл не найден");
      }

      let key = existingFile.key;
      let newExtension = existingFile.ext;
      let newMimeType = existingFile.mimeType;
      let newSize = existingFile.size;

      if (buffer && mimetype && size) {
        await storageService.remove(existingFile.key);

        const extension = path
          .extname(originalName || existingFile.name)
          .toLowerCase();
        const fileName = path.basename(
          originalName || existingFile.name,
          extension,
        );
        const safeFileName = fileName.replace(/[^a-zA-Z0-9]/g, "_");
        key = `${fileId}/${safeFileName}${extension}`;

        await storageService.upload(buffer, key, mimetype);

        newExtension = extension.replace(".", "");
        newMimeType = mimetype;
        newSize = size;
      }

      const updatedFile = await prisma.file.update({
        where: { id: fileId },
        data: {
          name: originalName || existingFile.name,
          key,
          ext: newExtension,
          mimeType: newMimeType,
          size: newSize,
        },
      });

      logger.debug({
        msg: "Файл обновлен",
        data: { fileId },
      });

      return updatedFile;
    } catch (error) {
      logger.error({
        msg: "Ошибка при обновлении файла",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { fileId },
      });
      throw error;
    }
  }

  public async deleteFile(fileId: string, userId: string) {
    try {
      const file = await this.getFile(fileId);
      if (!file) {
        throw ApiError.notFoundException("Файл не найден");
      }

      await storageService.remove(file.key);

      await prisma.file.delete({
        where: { id: fileId },
      });

      logger.debug({
        msg: "Файл удален",
        data: { fileId, userId },
      });

      return { success: true, message: "Файл успешно удален" };
    } catch (error) {
      logger.error({
        msg: "Ошибка при удалении файла",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { fileId, userId },
      });
      throw error;
    }
  }

  public async getDownloadData(fileId: string) {
    try {
      const file = await this.getFile(fileId);
      if (!file) {
        throw ApiError.notFoundException("Файл не найден");
      }
      const buffer = await storageService.getFileBuffer(file.key);

      return {
        buffer,
        filename: file.name,
        mimetype: file.mimeType,
        size: file.size,
      };
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении данных для скачивания",
        error: error instanceof Error ? error.message : "Unknown error",
        data: { fileId },
      });
      throw error;
    }
  }
}

const fileService = new FileService();
export default fileService;
