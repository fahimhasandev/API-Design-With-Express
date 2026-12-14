import express from "express";
import type { Application, NextFunction } from "express";
import { userRoute } from "../modules/users/user.route";
import { profileRoute } from "../modules/profile/profile.route";
import { authRoute } from "../modules/auth/auth.route";
import logger from "../middleware/logger";
import { auth } from "../middleware/auth";
import globalErrorHandler from "../middleware/globalErrorHandler";
import cors from "cors";

const app: Application = express();
const corsOptions = {
  origin: ["http://localhost:3000"], // "*" Allow all origins
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE", // Allow all HTTP methods
  preflightContinue: false,
  optionsSuccessStatus: 204, // Some legacy browsers (IE11, various SmartTVs) choke on 204
};
//app.use() --> to add middleware
app.use(cors(corsOptions));
app.use(express.json()); // for json data
app.use(express.text()); // for text data
app.use(express.urlencoded({ extended: true })); //encoded && also nested data
app.use(logger);

// user Route
app.use("/api/v1/users", userRoute);
app.use("/api/v1/profiles", profileRoute);
app.use("/api/v1/auth", authRoute);

// Global Error Handling Middleware
app.use(globalErrorHandler);

export default app;
