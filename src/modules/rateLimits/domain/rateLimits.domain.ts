import { HydratedDocument, model, Schema } from "mongoose";
import { RateLimitDBModel } from "../types/rateLimit-db";
import { RATE_LIMITS_ROUTER } from "../const/rateLimits-router-path.const";

export const RateLimitSchema = new Schema<RateLimitDBModel>({
  ip: { type: String, minLength: 1, trim: true, required: true },
  url: { type: String, minLength: 1, trim: true, required: true },
  method: { type: String, minLength: 1, trim: true, required: true },
  expiresAt: { type: Date, required: true },
});

RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel = model<RateLimitDBModel>(RATE_LIMITS_ROUTER.ROOT, RateLimitSchema);

export type RateLimitDocumentModel = HydratedDocument<RateLimitDBModel>;
