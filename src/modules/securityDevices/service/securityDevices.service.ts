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
  isError,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { SecurityDevicesRepository } from "../repository/securityDevices.repository";
import { inject, injectable } from "inversify";
import { SecurityDeviceDocumentModel } from "../domain/securityDevices.entity";
import { SecurityDeviceModel } from "../domain/securityDevices.domain";
import { JWEAdapter, JWEType } from "../../../core/adapters/jwe.adapter";
import { JWTAdapter, JWTType } from "../../../core/adapters/jwt.adapter";
import { UserDBModel } from "../../users/types/users-db.type";
import { Tokens } from "../../auth/mappers/auth-to-output.mapper";
import { userToOutputMapper } from "../../users/mappers/user-to-output.mapper";
import { MetaRequest } from "../../../core/helpers/collect-meta-request.helper";
@injectable()
export class SecurityDevicesService {
  constructor(
    @inject(SecurityDevicesRepository)
    protected securityDevicesRepository: SecurityDevicesRepository,
    @inject(JWEAdapter) protected jweAdapter: JWEAdapter,
    @inject(JWTAdapter) protected jwtAdapter: JWTAdapter,
  ) {}
  async getAllSession(userId: string): Promise<SuccessResult<WithId<SecurityDeviceDBModel>[]>> {
    const result = await this.securityDevicesRepository.getAllSession(userId);
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: result,
    });
  }
  async getSessionByDeviceId(deviceId: string): Promise<Result<SecurityDeviceDocumentModel>> {
    const session = await this.securityDevicesRepository.getSessionByDeviceId(deviceId);
    if (!session) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("device id", deviceId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: session,
    });
  }
  async createSession(
    user: WithId<UserDBModel>,
    meta: MetaRequest,
    mode: "jwt" | "jwe" = "jwt",
  ): Promise<Result<Tokens>> {
    const securityDevice = SecurityDeviceModel.createSecurityDevice({
      ip: meta.ip,
      title: meta.userAgent,
      userId: user._id.toString(),
    });
    const tokens = await this.composeTokens(user, securityDevice.deviceId, mode);
    if (isError(tokens)) return tokens;

    securityDevice.update(tokens.data.refreshToken.exp);

    await this.securityDevicesRepository.save(securityDevice);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: tokens.data,
    });
  }
  async updateSession(
    deviceId: string,
    user: WithId<UserDBModel>,
    mode: "jwt" | "jwe" = "jwt",
  ): Promise<Result<Tokens>> {
    const currentSession = await this.getSessionByDeviceId(deviceId);

    if (isError(currentSession)) {
      return failResult({
        status: ResultErrorStatus.Unauthorized,
        extensions: [ERROR_MESSAGES.Unauthorized("deviceId")],
      });
    }
    const tokens = await this.composeTokens(user, deviceId, mode);
    if (isError(tokens)) return tokens;

    currentSession.data.update(tokens.data.refreshToken.exp);

    await this.securityDevicesRepository.save(currentSession.data);

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: tokens.data,
    });
  }
  async composeTokens(
    user: WithId<UserDBModel>,
    deviceId: string,
    mode: "jwt" | "jwe" = "jwt",
  ): Promise<Result<Tokens>> {
    try {
      if (mode === "jwt") {
        const accessToken = await this.jwtAdapter.createToken(
          {
            userId: user._id.toString(),
            isEmailConfirmed: user.emailConfirmationIsConfirmed,
          },
          JWTType.ACCESS,
        );
        const refreshToken = await this.jwtAdapter.createToken(
          {
            userId: user._id.toString(),
            deviceId,
          },
          JWTType.REFRESH,
        );

        return okResult({
          status: ResultSuccessStatus.Ok,
          data: {
            accessToken,
            refreshToken,
          },
        });
      } else {
        const accessToken = await this.jweAdapter.encryptSession(
          {
            user: userToOutputMapper(user),
            sub: user._id.toString(),
          },
          JWEType.ACCESS,
        );
        const refreshToken = await this.jweAdapter.encryptSession(
          {
            user: userToOutputMapper(user),
            sub: user._id.toString(),
          },
          JWEType.REFRESH,
        );
        return okResult({
          status: ResultSuccessStatus.Ok,
          data: {
            accessToken,
            refreshToken,
          },
        });
      }
    } catch (__e) {
      return failResult({
        status: ResultErrorStatus.InternalServerError,
        extensions: [ERROR_MESSAGES.InternalServerError("composeTokens")],
      });
    }
  }
  async deleteAllSessionExcludeCurrent(
    currentDeviceId: string,
    userId: string,
  ): Promise<Result<null>> {
    const session = await this.getSessionByDeviceId(currentDeviceId);
    const allSession = await this.getAllSession(userId);

    if (isError(session)) return session;

    if (allSession.data.length === 1) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("other sessions")],
      });
    }

    await this.securityDevicesRepository.deleteAllSessionExcludeCurrent(currentDeviceId, userId);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async deleteSessionByDeviceId(deviceId: string, userId: string): Promise<Result<null>> {
    const session = await this.getSessionByDeviceId(deviceId);
    if (isError(session)) return session;
    if (session.data.userId !== userId) {
      return failResult({
        status: ResultErrorStatus.Forbidden,
        extensions: [ERROR_MESSAGES.Forbidden("user id", userId)],
      });
    }
    await this.securityDevicesRepository.deleteSessionByDeviceId(deviceId, userId);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
