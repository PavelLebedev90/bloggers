import { HydratedDocument } from "mongoose";
import { SecurityDeviceModel } from "./securityDevices.domain";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { randomUUID } from "node:crypto";

export type SecurityDeviceDocumentModel = HydratedDocument<
  SecurityDeviceDBModel,
  SecurityDeviceMethods
>;

export interface SecurityDeviceMethods {
  update(expiresAt: Date): void;
}

export class SecurityDeviceEntity implements SecurityDeviceMethods {
  private constructor(
    public expiresAt: Date,
    public issuedAt: Date,
  ) {}

  static createSecurityDevice(
    dto: Pick<SecurityDeviceDBModel, "userId" | "ip" | "title">,
  ): SecurityDeviceDocumentModel {
    const deviceId = randomUUID();
    const securityDevice = new SecurityDeviceModel({
      userId: dto.userId,
      deviceId,
      ip: dto.ip,
      title: dto.title.trim() || "Unknown device",
    });
    return securityDevice;
  }

  update(expiresAt: Date) {
    this.expiresAt = expiresAt;
    this.issuedAt = new Date();
  }
}
