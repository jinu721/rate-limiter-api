import { RateLimitRule } from "../models/RateLimitRule";

export class RateLimitRepository {
    private static rules: Map<string, RateLimitRule> = new Map();

    async findByClientId(clientId: string): Promise<RateLimitRule | null> {
        return RateLimitRepository.rules.get(clientId) || null;
    }

    async findAll(): Promise<RateLimitRule[]> {
        return Array.from(RateLimitRepository.rules.values());
    }

    async save(rule: RateLimitRule): Promise<RateLimitRule> {
        RateLimitRepository.rules.set(rule.clientId, rule);
        return rule;
    }

    async update(clientId: string, updates: Partial<RateLimitRule>): Promise<RateLimitRule | null> {
        const existing = RateLimitRepository.rules.get(clientId);
        if (!existing) return null;

        const updated = { ...existing, ...updates, updatedAt: new Date() };
        RateLimitRepository.rules.set(clientId, updated);
        return updated;
    }

    async delete(clientId: string): Promise<boolean> {
        return RateLimitRepository.rules.delete(clientId);
    }

    async resetCount(clientId: string, startTime: Date): Promise<void> {
        const rule = RateLimitRepository.rules.get(clientId);
        if (rule) {
            rule.currentRequestCount = 0;
            rule.windowStartTime = startTime;
            rule.updatedAt = new Date();
        }
    }
}
