import { hashEnv } from "../../../core/config/hash.config";
import { AuthInputModel } from "../types/auth-input.type";

import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import {
  failResult,
  isError,
  isSuccess,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { UsersService } from "../../users/service/users.service";
import { UserInputModel } from "../../users/types/users-input.type";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { emailTemplates } from "../../../core/mailer/email-templates";
import { Tokens } from "../mappers/auth-to-output.mapper";
import { SecurityDevicesService } from "../../securityDevices/service/securityDevices.service";
import { WithId } from "mongodb";
import { UserDBModel } from "../../users/types/users-db.type";
import { MetaRequest } from "../../../core/helpers/collect-meta-request.helper";
import { inject, injectable } from "inversify";
import { HashAdapter } from "../../../core/adapters/hash.adapter";
import { SmtpAdapter } from "../../../core/adapters/smtp.adapter";

enum EmailConfirmationType {
  CODE = "code",
  RECOVERY_CODE = "recoveryCode",
}
@injectable()
export class AuthService {
  constructor(
    @inject(UsersService) protected usersService: UsersService,
    @inject(SecurityDevicesService) protected securityDevicesService: SecurityDevicesService,
    @inject(HashAdapter) protected hashAdapter: HashAdapter,
    @inject(SmtpAdapter) protected smtpAdapter: SmtpAdapter,
  ) {}
  async login(
    bodyAuth: AuthInputModel,
    meta: MetaRequest,
    mode: "jwt" | "jwe" = "jwt",
  ): Promise<Result<Tokens>> {
    const userResult = await this.usersService.getUserByLoginOrEmail(bodyAuth.loginOrEmail);
    if (isError(userResult)) {
      return failResult({
        status: ResultErrorStatus.Unauthorized,
        extensions: [ERROR_MESSAGES.Unauthorized("loginOrEmail", bodyAuth.loginOrEmail)],
      });
    }
    try {
      const passwordVerify = await this.hashAdapter.verify(
        userResult.data.passwordHash,
        bodyAuth.password,
        {
          secret: hashEnv.PEPPER,
        },
      );
      if (!passwordVerify) {
        return failResult({
          status: ResultErrorStatus.Unauthorized,
          extensions: [ERROR_MESSAGES.Unauthorized("loginOrEmail", bodyAuth.loginOrEmail)],
        });
      }
    } catch {
      return failResult({
        status: ResultErrorStatus.InternalServerError,
        extensions: [ERROR_MESSAGES.InternalServerError("passwordVerify")],
      });
    }

    const tokens = await this.securityDevicesService.createSession(userResult.data, meta, mode);
    return tokens;
  }
  async logout(deviceId: string, userId: string): Promise<Result<null>> {
    const isDeleted = await this.securityDevicesService.deleteSessionByDeviceId(deviceId, userId);
    if (isError(isDeleted)) {
      return failResult({
        status: ResultErrorStatus.Unauthorized,
        extensions: [ERROR_MESSAGES.Unauthorized("deviceId")],
      });
    }
    return isDeleted;
  }
  async refreshToken(
    deviceId: string,
    userId: string,
    mode: "jwt" | "jwe" = "jwt",
  ): Promise<Result<Tokens>> {
    const userResult = await this.usersService.getUser(userId);
    if (isError(userResult)) {
      return failResult({
        status: ResultErrorStatus.Unauthorized,
        extensions: [ERROR_MESSAGES.Unauthorized("userId | deviceId")],
      });
    }

    const tokens = await this.securityDevicesService.updateSession(deviceId, userResult.data, mode);

    return tokens;
  }
  async createUser(
    bodyUser: UserInputModel,
  ): Promise<Result<{ userId: string; emailConfirmationCode: string | null }>> {
    const result = await this.usersService.createUser(bodyUser, { isConfirmed: false });
    const emailConfirmationCode = result.data?.emailConfirmationCode;
    if (isSuccess(result) && emailConfirmationCode) {
      this.smtpAdapter
        .sendMail({
          to: bodyUser.email,
          ...emailTemplates.registrationConfirmation({
            login: bodyUser.login,
            code: emailConfirmationCode,
          }),
        })
        .catch((error: unknown) =>
          console.error("Failed to send registration confirmation email", {
            userId: result.data.userId,
            email: bodyUser.email,
            error,
          }),
        );
    }
    return result;
  }
  async registrationConfirmAuth(emailConfirmationCode: string): Promise<Result<null>> {
    const userResult = await this.checkUserEmailConfirmationCode(
      emailConfirmationCode,
      EmailConfirmationType.CODE,
    );
    if (isError(userResult)) {
      return userResult;
    }
    const isUpdatedUser = await this.usersService.updateUser(userResult.data._id.toString(), {
      isConfirmed: true,
    });
    return isUpdatedUser;
  }
  async registrationEmailResendingAuth(email: string): Promise<Result<null>> {
    const userResult = await this.getUserByLoginOrEmail(email);
    if (isError(userResult)) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.NotFound("email", email)],
      });
    }

    if (userResult.data.emailConfirmationIsConfirmed) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.BadRequest("email")],
      });
    }
    await this.updateUserEmailConfirmationFields(userResult.data._id.toString(), false);
    const updatedUser = await this.usersService.getUser(userResult.data._id.toString());

    if (isError(updatedUser)) return updatedUser;

    if (updatedUser.data.emailConfirmationCode) {
      this.smtpAdapter
        .sendMail({
          to: updatedUser.data.email,
          ...emailTemplates.registrationConfirmation({
            login: updatedUser.data.login,
            code: updatedUser.data.emailConfirmationCode,
          }),
        })
        .catch((error: unknown) =>
          console.error("Failed to send registration confirmation email (resend)", {
            userId: updatedUser.data._id.toString(),
            email: updatedUser.data.email,
            error,
          }),
        );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async passwordRecoveryAuth(email: string): Promise<Result<null>> {
    const userResult = await this.getUserByLoginOrEmail(email);
    if (isError(userResult)) {
      return okResult({
        status: ResultSuccessStatus.NoContent,
        data: null,
      });
    }

    await this.updateUserEmailConfirmationFields(userResult.data._id.toString(), false);

    const updatedUser = await this.usersService.getUser(userResult.data._id.toString());
    if (isError(updatedUser)) return updatedUser;
    if (updatedUser.data.emailConfirmationCode) {
      this.smtpAdapter
        .sendMail({
          to: updatedUser.data.email,
          ...emailTemplates.passwordRecovery({
            login: updatedUser.data.login,
            code: updatedUser.data.emailConfirmationCode,
          }),
        })
        .catch((error: unknown) =>
          console.error("Failed to send password recovery email (resend)", {
            userId: updatedUser.data._id.toString(),
            email: updatedUser.data.email,
            error,
          }),
        );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async updatePassword(emailConfirmationCode: string, newPassword: string): Promise<Result<null>> {
    const userResult = await this.checkUserEmailConfirmationCode(
      emailConfirmationCode,
      EmailConfirmationType.RECOVERY_CODE,
    );
    if (isError(userResult)) {
      return userResult;
    }
    const isUpdatedUser = await this.usersService.updateUser(userResult.data._id.toString(), {
      isConfirmed: true,
      password: newPassword,
    });
    return isUpdatedUser;
  }

  async getUserByLoginOrEmail(email: string): Promise<Result<WithId<UserDBModel>>> {
    const user = await this.usersService.getUserByLoginOrEmail({ email });
    if (isError(user)) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("email", email)],
      });
    }
    return user;
  }
  async updateUserEmailConfirmationFields(
    userId: string,
    isConfirmed: boolean,
  ): Promise<Result<null>> {
    const result = await this.usersService.updateUser(userId, {
      isConfirmed,
    });
    return result;
  }
  async checkUserEmailConfirmationCode(
    emailConfirmationCode: string,
    confirmationType: EmailConfirmationType,
  ): Promise<Result<WithId<UserDBModel>>> {
    const user = await this.usersService.getUserByEmailConfirmationCode(emailConfirmationCode);
    if (isError(user)) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.BadRequest(confirmationType, emailConfirmationCode)],
      });
    }
    if (user.data.emailConfirmationIsConfirmed) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.NotFound(confirmationType, emailConfirmationCode)],
      });
    }
    const now = new Date();
    if (
      user.data.emailConfirmationExpirationDate &&
      user.data.emailConfirmationExpirationDate.getTime() < now.getTime()
    ) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.NotFound(confirmationType, emailConfirmationCode)],
      });
    }
    return user;
  }
}
