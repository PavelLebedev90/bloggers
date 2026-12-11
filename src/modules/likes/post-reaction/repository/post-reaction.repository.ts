import { ObjectId } from "mongodb";
import { injectable } from "inversify";
import { PostReactionModel } from "../domain/post-reaction.domain";
import { PostReactionDBModel } from "../types/post-reaction-db.type";
@injectable()
export class PostReactionRepository {
  async getPostReaction(postId: string) {
    return await PostReactionModel.findOne({ postId }).lean();
  }
  async createPostReaction(bodyPostReaction: PostReactionDBModel) {
    const like = await PostReactionModel.create(bodyPostReaction);
    return like._id.toString();
  }
  async updatePostReaction(
    postReactionId: string,
    bodyPostReaction: Omit<PostReactionDBModel, "postId">,
  ) {
    const result = await PostReactionModel.updateOne(
      { _id: new ObjectId(postReactionId) },
      { $set: bodyPostReaction },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
}
