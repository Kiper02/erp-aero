import {
  type NextFunction,
  type Request,
  type Response,
  Router,
} from "express";
import { verifyAuth } from "../middlewares/auth.middleware.js";
import fileController from "../controllers/file.controller.js";
import {
  handleUploadError,
  singleUpload,
} from "../middlewares/file.middleware.js";

const router = Router();

router.use(verifyAuth);

/**
 * @swagger
 * /file/upload:
 *   post:
 *     summary: Загрузка файла
 *     description: Добавление нового файла в систему
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Файл для загрузки
 *     responses:
 *       200:
 *         description: Файл успешно загружен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b"
 *                 name:
 *                   type: string
 *                   example: "document.pdf"
 *                 ext:
 *                   type: string
 *                   example: "pdf"
 *                 mimeType:
 *                   type: string
 *                   example: "application/pdf"
 *                 size:
 *                   type: number
 *                   example: 102400
 *                 uploadedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00Z"
 *       400:
 *         description: Ошибка при загрузке файла
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Не удалось получить файл"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  "/upload",
  singleUpload,
  handleUploadError,
  (req: Request, res: Response, next: NextFunction) => {
    fileController.upload(req, res, next);
  },
);

/**
 * @swagger
 * /file/list:
 *   get:
 *     summary: Список файлов
 *     description: Получение списка файлов с пагинацией
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Номер страницы
 *       - in: query
 *         name: list_size
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Количество файлов на странице
 *     responses:
 *       200:
 *         description: Список файлов
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 files:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b"
 *                       name:
 *                         type: string
 *                         example: "document.pdf"
 *                       ext:
 *                         type: string
 *                         example: "pdf"
 *                       mimeType:
 *                         type: string
 *                         example: "application/pdf"
 *                       size:
 *                         type: number
 *                         example: 102400
 *                       uploadedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 50
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     hasNext:
 *                       type: boolean
 *                       example: true
 *                     hasPrev:
 *                       type: boolean
 *                       example: false
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get("/list", (req, res, next) => {
  fileController.list(req, res, next);
});

/**
 * @swagger
 * /file/{id}:
 *   get:
 *     summary: Информация о файле
 *     description: Получение информации о конкретном файле
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID файла
 *     responses:
 *       200:
 *         description: Информация о файле
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b"
 *                     name:
 *                       type: string
 *                       example: "document.pdf"
 *                     ext:
 *                       type: string
 *                       example: "pdf"
 *                     mimeType:
 *                       type: string
 *                       example: "application/pdf"
 *                     size:
 *                       type: number
 *                       example: 102400
 *                     uploadedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Файл не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Файл не найден"
 */
router.get("/:id", (req, res, next) => {
  fileController.getFileInfo(req, res, next);
});

/**
 * @swagger
 * /file/download/{id}:
 *   get:
 *     summary: Скачивание файла
 *     description: Скачивание конкретного файла
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID файла
 *     responses:
 *       200:
 *         description: Файл для скачивания
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             schema:
 *               type: string
 *             description: Имя файла для скачивания
 *           Content-Type:
 *             schema:
 *               type: string
 *             description: MIME тип файла
 *           Content-Length:
 *             schema:
 *               type: integer
 *             description: Размер файла в байтах
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Файл не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Файл не найден"
 */
router.get("/download/:id", (req, res, next) => {
  fileController.download(req, res, next);
});

/**
 * @swagger
 * /file/update/{id}:
 *   put:
 *     summary: Обновление файла
 *     description: Обновление текущего документа на новый
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID файла
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Новый файл
 *     responses:
 *       200:
 *         description: Файл успешно обновлен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b"
 *                 name:
 *                   type: string
 *                   example: "new_document.pdf"
 *                 ext:
 *                   type: string
 *                   example: "pdf"
 *                 mimeType:
 *                   type: string
 *                   example: "application/pdf"
 *                 size:
 *                   type: number
 *                   example: 204800
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T11:30:00Z"
 *       400:
 *         description: Ошибка при обновлении файла
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Новый файл не был загружен"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Файл не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Файл не найден"
 */
router.put(
  "/update/:id",
  singleUpload,
  handleUploadError,
  (req: Request, res: Response, next: NextFunction) => {
    fileController.update(req, res, next);
  },
);

/**
 * @swagger
 * /file/delete/{id}:
 *   delete:
 *     summary: Удаление файла
 *     description: Удаление документа из базы и хранилища
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID файла
 *     responses:
 *       200:
 *         description: Файл успешно удален
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Файл успешно удален"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Файл не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Файл не найден"
 */
router.delete("/delete/:id", (req, res, next) => {
  fileController.delete(req, res, next);
});

export default router;
