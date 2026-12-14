import { ObjectId } from "mongodb";
import { PostWithReactions } from "../types/posts-db.type";
import { injectable } from "inversify";
import { PostModel } from "../domain/posts.domain";
import { getPostAggregate } from "../helpers/aggregate/get-post.aggregate";
import { PostDocumentModel } from "../domain/posts.entity";
@injectable()
export class PostsRepository {
  async getPost(postId: string): Promise<PostDocumentModel | null> {
    return await PostModel.findById(postId);
  }
  async getPostWithReaction(
    postId: string,
    userId?: string,
  ): Promise<PostWithReactions | undefined> {
    const pipeline = getPostAggregate(postId, userId);
    const [post] = await PostModel.aggregate<PostWithReactions>(pipeline);
    return post;
  }
  async save(post: PostDocumentModel): Promise<PostDocumentModel> {
    return await post.save();
  }
  async deletePost(postId: string) {
    await PostModel.deleteOne({ _id: new ObjectId(postId) });
  }
}
