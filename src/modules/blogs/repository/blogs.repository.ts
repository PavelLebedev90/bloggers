import { injectable } from "inversify";
import { BlogModel } from "../domain/blogs.domain";
import { BlogDBModel } from "../types/blogs-db.type";
@injectable()
export class BlogsRepository {
  async getBlog(blogId: string) {
    return await BlogModel.findById(blogId).lean();
  }
  async createBlog(bodyBlog: BlogDBModel): Promise<string> {
    const blog = await BlogModel.create(bodyBlog);
    return blog._id.toString();
  }
  async updateBlog(blogId: string, bodyBlog: Omit<BlogDBModel, "createdAt" | "isMembership">) {
    const result = await BlogModel.updateOne(
      { _id: blogId },
      { $set: bodyBlog },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
  async deleteBlog(blogId: string) {
    const result = await BlogModel.deleteOne({ _id: blogId });
    return result.deletedCount === 1;
  }
}
