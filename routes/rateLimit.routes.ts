import { Router } from "express";
import { RateLimitController } from "../controllers/RateLimitController";
import { rateLimiter } from "../middlewares/rateLimiter.mw";

const router = Router();
const controller = new RateLimitController();

router.post("/", controller.createRule);
router.get("/", controller.getAllRules);
router.get("/:clientId", controller.getRule);
router.patch("/:clientId", controller.updateRule);
router.delete("/:clientId", controller.deleteRule);

router.post("/:clientId/reset", controller.resetLimit);
router.get("/:clientId/check", controller.checkStatus);

router.get("/test/protected", rateLimiter, (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Request allowed by rate limiter middleware",
    });
});

export default router;
