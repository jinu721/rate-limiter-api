import express from "express";
import cors from "cors";
import rateLimitRoutes from "./routes/rateLimit.routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/rate-limits", rateLimitRoutes);

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.all("*", (req, res, next) => {
    const error = new Error(`Can't find ${req.originalUrl} on this server!`) as any;
    error.statusCode = 404;
    next(error);
});

app.use(errorHandler);

export default app;
