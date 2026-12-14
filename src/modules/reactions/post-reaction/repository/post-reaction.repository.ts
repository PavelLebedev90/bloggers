import { injectable } from "inversify";
import { PostReactionModel } from "../domain/post-reaction.domain";
import { PostReactionDocumentModel } from "../domain/post-reaction.entity";
@injectable()
export class PostReactionRepository {
  async getPostReaction(postReactionId: string): Promise<PostReactionDocumentModel | null> {
    return await PostReactionModel.findById(postReactionId);
  }
  async save(postReaction: PostReactionDocumentModel) {
    return await postReaction.save();
  }
}
