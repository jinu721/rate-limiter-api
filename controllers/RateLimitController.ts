import { Request, Response } from "express";
import { RateLimitService } from "../services/RateLimitService";
import { asyncHandler } from "../utils/asyncHandler";

export class RateLimitController {
    private service = new RateLimitService();

    createRule = asyncHandler(async (req: Request, res: Response) => {
        const rule = await this.service.createRule(req.body);
        res.status(201).json({
            status: "success",
            data: rule,
        });
    });

    getAllRules = asyncHandler(async (req: Request, res: Response) => {
        const rules = await this.service.getAllRules();
        res.status(200).json({
            status: "success",
            results: rules.length,
            data: rules,
        });
    });

    getRule = asyncHandler(async (req: Request, res: Response) => {
        const rule = await this.service.getRuleByClientId(req.params.clientId);
        res.status(200).json({
            status: "success",
            data: rule,
        });
    });

    updateRule = asyncHandler(async (req: Request, res: Response) => {
        const rule = await this.service.updateRule(req.params.clientId, req.body);
        res.status(200).json({
            status: "success",
            data: rule,
        });
    });

    deleteRule = asyncHandler(async (req: Request, res: Response) => {
        await this.service.deleteRule(req.params.clientId);
        res.status(204).json({
            status: "success",
            data: null,
        });
    });

    checkStatus = asyncHandler(async (req: Request, res: Response) => {
        const clientId = req.params.clientId || (req.headers["x-api-key"] as string) || req.ip;
        const result = await this.service.isRequestAllowed(clientId as string);
        res.status(200).json({
            status: "success",
            data: result,
        });
    });

    resetLimit = asyncHandler(async (req: Request, res: Response) => {
        await this.service.resetClientLimit(req.params.clientId);
        res.status(200).json({
            status: "success",
            message: "Rate limit reset successfully",
        });
    });
}
