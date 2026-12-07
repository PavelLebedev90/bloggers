import { HydratedDocument, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../core/consts/regex/regex.const";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { SECURITY_DEVICES_ROUTER } from "../const/securityDevices-router-path.const";

export const SecurityDeviceSchema = new Schema<SecurityDeviceDBModel>({
  deviceId: { type: String, minLength: 1, trim: true, required: true },
  title: { type: String, minLength: 1, trim: true, required: true },
  ip: { type: String, minLength: 1, trim: true, required: true },
  userId: { type: String, match: objectIdRegex, required: true },
  issuedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

SecurityDeviceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SecurityDeviceModel = model<SecurityDeviceDBModel>(
  SECURITY_DEVICES_ROUTER.ROOT,
  SecurityDeviceSchema,
);

export type SecurityDeviceDocumentModel = HydratedDocument<SecurityDeviceDBModel>;
