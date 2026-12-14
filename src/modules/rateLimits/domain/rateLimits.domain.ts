import { Model, model, Schema } from "mongoose";
import { RateLimitDBModel } from "../types/rateLimit-db";
import { RATE_LIMITS_ROUTER } from "../const/rateLimits-router-path.const";
import { RateLimitEntity, RateLimitMethods } from "./rateLimits.entity";

export type RateLimitModel = Model<RateLimitDBModel, unknown, RateLimitMethods> &
  typeof RateLimitEntity;

export const RateLimitSchema = new Schema<RateLimitDBModel, RateLimitModel, RateLimitMethods>({
  ip: { type: String, minLength: 1, trim: true, required: true },
  url: { type: String, minLength: 1, trim: true, required: true },
  method: { type: String, minLength: 1, trim: true, required: true },
  expiresAt: { type: Date, required: true },
});

RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

RateLimitSchema.loadClass(RateLimitEntity);

export const RateLimitModel = model<RateLimitDBModel, RateLimitModel>(
  RATE_LIMITS_ROUTER.ROOT,
  RateLimitSchema,
);
