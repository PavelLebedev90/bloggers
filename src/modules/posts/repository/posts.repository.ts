import { ObjectId } from "mongodb";
import { PostDBModel, PostWithReactions } from "../types/posts-db.type";
import { injectable } from "inversify";
import { PostModel } from "../domain/posts.domain";
import { getPostAggregate } from "../helpers/aggregate/get-post.aggregate";
@injectable()
export class PostsRepository {
  async getPost(postId: string, userId?: string): Promise<PostWithReactions | undefined> {
    const pipeline = getPostAggregate(postId, userId);
    const [post] = await PostModel.aggregate<PostWithReactions>(pipeline);
    return post;
  }
  async createPost(bodyPost: PostDBModel): Promise<string> {
    const post = await PostModel.create(bodyPost);
    return post._id.toString();
  }
  async updatePost(postId: string, bodyPost: Omit<PostDBModel, "createdAt">) {
    const result = await PostModel.updateOne(
      { _id: new ObjectId(postId) },
      { $set: bodyPost },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
  async deletePost(postId: string) {
    const result = await PostModel.deleteOne({ _id: new ObjectId(postId) });
    return result.deletedCount === 1;
  }
}
