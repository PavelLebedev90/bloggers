import { WithId } from "mongodb";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import {
  Result,
  ResultErrorStatus,
  ResultSuccessStatus,
  SuccessResult,
} from "../../../core/types/result.type";
import {
  failResult,
  isSuccess,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { SecurityDevicesRepository } from "../repository/securityDevices.repository";
import { inject, injectable } from "inversify";
@injectable()
export class SecurityDevicesService {
  constructor(
    @inject(SecurityDevicesRepository)
    protected securityDevicesRepository: SecurityDevicesRepository,
  ) {}
  async getAllSession(userId: string): Promise<Result<WithId<SecurityDeviceDBModel>[]>> {
    const result = await this.securityDevicesRepository.getAllSession(userId);
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: result,
    });
  }
  async getSessionByDeviceId(deviceId: string): Promise<Result<WithId<SecurityDeviceDBModel>>> {
    const session = await this.securityDevicesRepository.getSessionByDeviceId(deviceId);
    if (!session) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("device id", deviceId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: session,
    });
  }
  async createSession(session: SecurityDeviceDBModel): Promise<SuccessResult<string>> {
    const sessionId = await this.securityDevicesRepository.createSession(session);
    return okResult({
      status: ResultSuccessStatus.Created,
      data: sessionId,
    });
  }
  async updateSession(session: SecurityDeviceDBModel): Promise<SuccessResult<boolean>> {
    const isUpdated = await this.securityDevicesRepository.updateSession(session);
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: isUpdated,
    });
  }
  async deleteAllSessionExcludeCurrent(
    currentDeviceId: string,
    userId: string,
  ): Promise<Result<true>> {
    const isDeleted = await this.securityDevicesRepository.deleteAllSessionExcludeCurrent(
      currentDeviceId,
      userId,
    );
    if (!isDeleted) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("device id", currentDeviceId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isDeleted,
    });
  }
  async deleteSessionByDeviceId(deviceId: string, userId: string): Promise<Result<true>> {
    const session = await this.getSessionByDeviceId(deviceId);
    if (isSuccess(session) && session.data.userId !== userId) {
      return failResult({
        status: ResultErrorStatus.Forbidden,
        extensions: [ERROR_MESSAGES.Forbidden("user id", userId)],
      });
    }
    const isDeleted = await this.securityDevicesRepository.deleteSessionByDeviceId(
      deviceId,
      userId,
    );
    if (!isDeleted) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("device id", deviceId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isDeleted,
    });
  }
  collectSessionInfo(meta: {
    ip: string;
    userAgent: string;
    userId: string;
    exp: Date;
    deviceId: string;
  }): SecurityDeviceDBModel {
    return {
      expiresAt: meta.exp,
      userId: meta.userId,
      deviceId: meta.deviceId,
      ip: meta.ip,
      title: meta.userAgent.trim() || "Unknown device",
      issuedAt: new Date(),
    };
  }
}
