import { injectable } from "inversify";
import { ResultSuccessStatus } from "../../../core/types/result.type";
import { okResult } from "../../../core/utils/formatters/result/result.formatter";
import { securityDevicesToOutputMapper } from "../mappers/securityDevices-to-output.mapper";
import { SecurityDeviceModel } from "../domain/securityDevices.domain";
@injectable()
export class SecurityDevicesQueryRepository {
  async getAllSession(currentUserId: string) {
    const result = await SecurityDeviceModel.find({ userId: currentUserId }).lean();
    return okResult({
      data: securityDevicesToOutputMapper(result),
      status: ResultSuccessStatus.Ok,
    });
  }
}
