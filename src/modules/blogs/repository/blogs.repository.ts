import { injectable } from "inversify";
import { BlogModel } from "../domain/blogs.domain";
import { BlogDocumentModel } from "../domain/blogs.entity";
@injectable()
export class BlogsRepository {
  async getBlog(blogId: string): Promise<BlogDocumentModel | null> {
    return await BlogModel.findById(blogId);
  }
  async save(blog: BlogDocumentModel): Promise<BlogDocumentModel> {
    return await blog.save();
  }
  async deleteBlog(blogId: string) {
    await BlogModel.deleteOne({ _id: blogId });
  }
}
