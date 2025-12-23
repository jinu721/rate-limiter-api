import { Request, Response, NextFunction } from "express";
import { RateLimitService } from "../services/RateLimitService";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const rateLimitService = new RateLimitService();

export const rateLimiter = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const clientId = (req.headers["x-api-key"] as string) || req.ip;

    if (!clientId) {
        return next(new AppError("Client identification missing", 400));
    }

    try {
        const result = await rateLimitService.isRequestAllowed(clientId);

        res.setHeader("X-RateLimit-Remaining", result.remaining);
        res.setHeader("X-RateLimit-Reset", result.resetTime.toISOString());

        if (!result.allowed) {
            return next(new AppError("Too many requests. Please try again later.", 429));
        }

        next();
    } catch (error) {
        next(error);
    }
});
