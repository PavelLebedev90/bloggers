import { Model, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../core/consts/regex/regex.const";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { SECURITY_DEVICES_ROUTER } from "../const/securityDevices-router-path.const";
import { SecurityDeviceEntity, SecurityDeviceMethods } from "./securityDevices.entity";

export type SecurityDeviceModel = Model<SecurityDeviceDBModel, unknown, SecurityDeviceMethods> &
  typeof SecurityDeviceEntity;

export const SecurityDeviceSchema = new Schema<
  SecurityDeviceDBModel,
  SecurityDeviceModel,
  SecurityDeviceMethods
>({
  deviceId: { type: String, minLength: 1, trim: true, required: true },
  title: { type: String, minLength: 1, trim: true, required: true },
  ip: { type: String, minLength: 1, trim: true, required: true },
  userId: { type: String, match: objectIdRegex, required: true },
  issuedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

SecurityDeviceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

SecurityDeviceSchema.loadClass(SecurityDeviceEntity);

export const SecurityDeviceModel = model<SecurityDeviceDBModel, SecurityDeviceModel>(
  SECURITY_DEVICES_ROUTER.ROOT,
  SecurityDeviceSchema,
);
