import { RateLimitRepository } from "../repositories/RateLimitRepository";
import { CreateRateLimitDto, RateLimitRule, UpdateRateLimitDto } from "../models/RateLimitRule";
import { AppError } from "../utils/AppError";

export class RateLimitService {
    private repository = new RateLimitRepository();

    async createRule(dto: CreateRateLimitDto): Promise<RateLimitRule> {
        const existing = await this.repository.findByClientId(dto.clientId);
        if (existing) {
            throw new AppError("Rate limit rule already exists for this client", 400);
        }

        const newRule: RateLimitRule = {
            id: Math.random().toString(36).substr(2, 9),
            clientId: dto.clientId,
            maxRequests: dto.maxRequests,
            windowDurationInSeconds: dto.windowDurationInSeconds,
            currentRequestCount: 0,
            windowStartTime: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        return await this.repository.save(newRule);
    }

    async getAllRules(): Promise<RateLimitRule[]> {
        return await this.repository.findAll();
    }

    async getRuleByClientId(clientId: string): Promise<RateLimitRule> {
        const rule = await this.repository.findByClientId(clientId);
        if (!rule) {
            throw new AppError("Rate limit rule not found", 404);
        }
        return rule;
    }

    async updateRule(clientId: string, dto: UpdateRateLimitDto): Promise<RateLimitRule> {
        const updated = await this.repository.update(clientId, dto);
        if (!updated) {
            throw new AppError("Rate limit rule not found", 404);
        }
        return updated;
    }

    async deleteRule(clientId: string): Promise<void> {
        const deleted = await this.repository.delete(clientId);
        if (!deleted) {
            throw new AppError("Rate limit rule not found", 404);
        }
    }

    async isRequestAllowed(clientId: string): Promise<{ allowed: boolean; remaining: number; resetTime: Date }> {
        const rule = await this.repository.findByClientId(clientId);

        if (!rule) {
            throw new AppError("No rate limit rule found for this client", 403);
        }

        const now = new Date();
        const windowEnd = new Date(rule.windowStartTime.getTime() + rule.windowDurationInSeconds * 1000);

        if (now > windowEnd) {
            rule.windowStartTime = now;
            rule.currentRequestCount = 0;
        }

        if (rule.currentRequestCount >= rule.maxRequests) {
            return {
                allowed: false,
                remaining: 0,
                resetTime: new Date(rule.windowStartTime.getTime() + rule.windowDurationInSeconds * 1000)
            };
        }

        rule.currentRequestCount += 1;
        rule.updatedAt = now;
        await this.repository.save(rule);

        return {
            allowed: true,
            remaining: rule.maxRequests - rule.currentRequestCount,
            resetTime: new Date(rule.windowStartTime.getTime() + rule.windowDurationInSeconds * 1000)
        };
    }

    async resetClientLimit(clientId: string): Promise<void> {
        const rule = await this.repository.findByClientId(clientId);
        if (!rule) {
            throw new AppError("Rate limit rule not found", 404);
        }
        await this.repository.resetCount(clientId, new Date());
    }
}
