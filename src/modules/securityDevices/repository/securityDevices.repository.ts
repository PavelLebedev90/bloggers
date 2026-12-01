import { injectable } from "inversify";
import { SecurityDeviceDBModel } from "../types/securityDevice-db";
import { SecurityDeviceModel } from "../domain/securityDevices.domain";
@injectable()
export class SecurityDevicesRepository {
  async getAllSession(currentUserId: string) {
    return await SecurityDeviceModel.find({ userId: currentUserId }).lean();
  }
  async getSessionByDeviceId(deviceId: string) {
    return await SecurityDeviceModel.findOne({ deviceId }).lean();
  }
  async createSession(session: SecurityDeviceDBModel) {
    const securityDevice = await SecurityDeviceModel.insertOne(session);
    return securityDevice._id.toString();
  }
  async updateSession(session: SecurityDeviceDBModel) {
    const result = await SecurityDeviceModel.updateOne(
      { deviceId: session.deviceId },
      { $set: session },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
  async deleteAllSessionExcludeCurrent(currentDeviceId: string, currentUserId: string) {
    const result = await SecurityDeviceModel.deleteMany({
      deviceId: { $ne: currentDeviceId },
      userId: currentUserId,
    });
    return result.deletedCount >= 1;
  }
  async deleteSessionByDeviceId(deviceId: string, currentUserId: string) {
    const result = await SecurityDeviceModel.deleteOne({ deviceId, userId: currentUserId });
    return result.deletedCount === 1;
  }
}
