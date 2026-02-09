import {
  DeleteObjectCommand,
  DeleteObjectCommandInput,
  GetObjectCommand,
  GetObjectCommandInput,
  PutObjectCommand,
  type PutObjectCommandInput,
  S3Client,
} from "@aws-sdk/client-s3";
import configService from "../utils/config.js";
import { logger } from "../lib/logger.js";
import { ApiError } from "../lib/error.js";
import { Readable } from "stream";

class StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;

  public constructor() {
    this.client = new S3Client({
      endpoint: configService.getOrThrow<string>("S3_ENDPOINT"),
      credentials: {
        accessKeyId: configService.getOrThrow<string>("S3_ACCESS_KEY_ID"),
        secretAccessKey: configService.getOrThrow<string>(
          "S3_SECRET_ACCESS_KEY",
        ),
      },
      forcePathStyle: true,
      region: "ru-1",
    });
    this.bucket = configService.getOrThrow<string>("S3_BUCKET_NAME");
  }

  public async upload(buffer: Buffer, key: string, mimetype: string) {
    const command: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
      Body: buffer,
      ContentType: mimetype,
    };

    try {
      await this.client.send(new PutObjectCommand(command));
    } catch (error) {
      throw error;
    }
  }

  public async getFile(key: string) {
    const command: GetObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
    };

    try {
      const existingFile = await this.client.send(
        new GetObjectCommand(command),
      );
      if (!existingFile) {
        logger.info({
          msg: "Файл не найден",
          data: {
            key,
          },
        });
        throw ApiError.notFoundException(
          `Не удалось получить файл с ключём "${key}"`,
        );
      }
      return `${configService.getOrThrow("S3_ENDPOINT")}/${configService.getOrThrow("S3_BUCKET_NAME")}/${key}`;
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении файла из хранилища",
        data: {
          key,
        },
        error: error,
      });
      throw error;
    }
  }

  public async getFileBuffer(key: string): Promise<Buffer> {
    const command: GetObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
    };

    try {
      const response = await this.client.send(new GetObjectCommand(command));

      if (!response.Body) {
        throw ApiError.notFoundException(
          `Не удалось получить файл с ключём "${key}"`,
        );
      }

      const stream = response.Body as Readable;
      const chunks: Buffer[] = [];

      for await (const chunk of stream) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      logger.error({
        msg: "Ошибка при получении файла из хранилища",
        data: { key },
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  public async remove(key: string) {
    const command: DeleteObjectCommandInput = {
      Bucket: this.bucket,
      Key: String(key),
    };
    try {
      await this.client.send(new DeleteObjectCommand(command));
    } catch (error) {
      logger.error({
        msg: "Ошибка при удалении файла из хранилища",
        data: {
          key,
        },
      });
      throw error;
    }
  }
}

const storageService = new StorageService();
export default storageService;
