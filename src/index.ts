import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import requestLoggerMiddleware from "./middlewares/logger.middleware.js";
import authRoute from "./routes/auth.route";
import fileRoute from "./routes/file.route";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import swaggerDefinition from "./docs/swagger.js";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import cors from 'cors'

const app = express();
const port = process.env.APPLICATION_PORT || 5000;

const options = {
  swaggerDefinition,
  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJSDoc(options);
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec),
);

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLoggerMiddleware);

app.use("/", (req: Request, res: Response, next: NextFunction) => {
  return res.status(200).json({
    message: "Server is running"
  })
})
app.use("/", authRoute);
app.use("/file", fileRoute);

app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  console.log(`API Documentation: http://localhost:${port}/api-docs`);
});
