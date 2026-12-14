import { HydratedDocument } from "mongoose";
import { RateLimitModel } from "./rateLimits.domain";
import { RateLimitDBModel } from "../types/rateLimit-db";

export type RateLimitDocumentModel = HydratedDocument<RateLimitDBModel, RateLimitMethods>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface RateLimitMethods {}

export class RateLimitEntity implements RateLimitMethods {
  private constructor(
    public ip: string,
    public method: string,
    public url: string,
    public expiresAt: Date,
  ) {}

  static createRateLimit(dto: Omit<RateLimitDBModel, "expiresAt">): RateLimitDocumentModel {
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + 10);
    const rateLimit = new RateLimitModel({
      ip: dto.ip,
      method: dto.method,
      url: dto.url,
      expiresAt,
    });
    return rateLimit;
  }
}
