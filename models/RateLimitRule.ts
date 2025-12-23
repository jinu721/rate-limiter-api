export interface RateLimitRule {
    id: string;
    clientId: string; 
    maxRequests: number;
    windowDurationInSeconds: number;
    currentRequestCount: number;
    windowStartTime: Date;
    createdAt: Date;
    updatedAt: Date;    
}

export interface CreateRateLimitDto {
    clientId: string;
    maxRequests: number;
    windowDurationInSeconds: number;
}

export interface UpdateRateLimitDto {
    maxRequests?: number;
    windowDurationInSeconds?: number;
}
