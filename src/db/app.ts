import express from "express";
import type { Application } from "express";
import { userRoute } from "../modules/users/user.route";

const app: Application = express();

//app.use() --> to add middleware
app.use(express.json()); // for json data
app.use(express.text()); // for text data
app.use(express.urlencoded({ extended: true })); //encoded && also nested data

// user Route
app.use("/api/v1/users", userRoute);

export default app;
