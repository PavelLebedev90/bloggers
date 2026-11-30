import { ObjectId, WithId } from "mongodb";
import { PostDBModel } from "../types/posts-db.type";
import { injectable } from "inversify";
import { PostModel } from "../domain/posts.domain";
@injectable()
export class PostsRepository {
  async getPost(postId: string): Promise<WithId<PostDBModel> | null> {
    const post = await PostModel.findById(postId).lean();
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
