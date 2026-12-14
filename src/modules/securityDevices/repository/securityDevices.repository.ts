import { injectable } from "inversify";
import { SecurityDeviceModel } from "../domain/securityDevices.domain";
import { SecurityDeviceDocumentModel } from "../domain/securityDevices.entity";
@injectable()
export class SecurityDevicesRepository {
  async getAllSession(currentUserId: string) {
    return await SecurityDeviceModel.find({ userId: currentUserId }).lean();
  }
  async getSessionByDeviceId(deviceId: string): Promise<SecurityDeviceDocumentModel | null> {
    return await SecurityDeviceModel.findOne({ deviceId });
  }
  async save(session: SecurityDeviceDocumentModel) {
    return await session.save();
  }
  async deleteAllSessionExcludeCurrent(currentDeviceId: string, currentUserId: string) {
    await SecurityDeviceModel.deleteMany({
      deviceId: { $ne: currentDeviceId },
      userId: currentUserId,
    });
  }
  async deleteSessionByDeviceId(deviceId: string, currentUserId: string) {
    await SecurityDeviceModel.deleteOne({ deviceId, userId: currentUserId });
  }
}
