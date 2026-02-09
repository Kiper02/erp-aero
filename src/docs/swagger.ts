import { type SwaggerDefinition } from "swagger-jsdoc";

const swaggerDefinition: SwaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "ERP.AERO API Documentation",
    version: "1.0.0",
    description: "API тестового задания ERP.AERO",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Development server",
    },
    {
      url: "https://api.erp-aero.com",
      description: "Production server",
    },
  ],
  tags: [
    {
      name: "Auth",
      description: "Аутентификация и авторизация",
    },
    {
      name: "Files",
      description: "Работа с файлами",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT токен аутентификации",
      },
      deviceIdHeader: {
        type: "apiKey",
        in: "header",
        name: "x-device-id",
        description: "Идентификатор устройства",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Ошибка валидации",
          },
        },
        required: ["message"],
      },
      SuccessMessage: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Операция выполнена успешно",
          },
        },
      },
      AuthTokens: {
        type: "object",
        properties: {
          accessToken: {
            type: "string",
            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          },
          refreshToken: {
            type: "string",
            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          },
          userId: {
            type: "string",
            example: "user@example.com",
          },
        },
        required: ["accessToken", "refreshToken", "userId"],
      },
      FileInfo: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b",
          },
          name: {
            type: "string",
            example: "document.pdf",
          },
          ext: {
            type: "string",
            example: "pdf",
          },
          mimeType: {
            type: "string",
            example: "application/pdf",
          },
          size: {
            type: "number",
            example: 102400,
          },
          uploadedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-15T10:30:00Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-15T10:30:00Z",
          },
        },
        required: ["id", "name", "ext", "mimeType", "size", "uploadedAt"],
      },
      FileUploadResponse: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "c7f3a8b2-4e5d-4a8c-9f2b-1c3d4e5f6a7b",
          },
          name: {
            type: "string",
            example: "document.pdf",
          },
          ext: {
            type: "string",
            example: "pdf",
          },
          mimeType: {
            type: "string",
            example: "application/pdf",
          },
          size: {
            type: "number",
            example: 102400,
          },
          uploadedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-15T10:30:00Z",
          },
        },
        required: ["id", "name", "ext", "mimeType", "size", "uploadedAt"],
      },
      FileListResponse: {
        type: "object",
        properties: {
          files: {
            type: "array",
            items: {
              $ref: "#/components/schemas/FileInfo",
            },
          },
          meta: {
            type: "object",
            properties: {
              page: {
                type: "integer",
                example: 1,
              },
              limit: {
                type: "integer",
                example: 10,
              },
              total: {
                type: "integer",
                example: 50,
              },
              totalPages: {
                type: "integer",
                example: 5,
              },
              hasNext: {
                type: "boolean",
                example: true,
              },
              hasPrev: {
                type: "boolean",
                example: false,
              },
            },
            required: [
              "page",
              "limit",
              "total",
              "totalPages",
              "hasNext",
              "hasPrev",
            ],
          },
        },
        required: ["files", "meta"],
      },
      UserInfo: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "user@example.com",
          },
        },
        required: ["id"],
      },
    },
    responses: {
      UnauthorizedError: {
        description: "Ошибка аутентификации",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Неавторизованный доступ",
            },
          },
        },
      },
      BadRequestError: {
        description: "Некорректный запрос",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Некорректные данные запроса",
            },
          },
        },
      },
      ValidationError: {
        description: "Ошибка валидации",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Поле 'email' обязательно для заполнения",
            },
          },
        },
      },
      NotFoundError: {
        description: "Ресурс не найден",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Пользователь не найден",
            },
          },
        },
      },
      ConflictError: {
        description: "Конфликт (ресурс уже существует)",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Пользователь с таким email уже существует",
            },
          },
        },
      },
      InternalServerError: {
        description: "Внутренняя ошибка сервера",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              message: "Внутренняя ошибка сервера",
            },
          },
        },
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
};

export default swaggerDefinition;
