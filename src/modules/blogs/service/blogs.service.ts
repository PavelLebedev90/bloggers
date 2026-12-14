import { BlogsRepository } from "../repository/blogs.repository";
import {
  failResult,
  isError,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import {
  Result,
  ResultErrorStatus,
  ResultSuccessStatus,
  SuccessResult,
} from "../../../core/types/result.type";
import { inject, injectable } from "inversify";
import { BlogInputModel } from "../types/blogs-input.type";
import { BlogModel } from "../domain/blogs.domain";
import { BlogDocumentModel } from "../domain/blogs.entity";
@injectable()
export class BlogsService {
  constructor(@inject(BlogsRepository) protected blogsRepository: BlogsRepository) {}

  async getBlog(blogId: string): Promise<Result<BlogDocumentModel>> {
    const blog = await this.blogsRepository.getBlog(blogId);

    if (!blog) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("blog id", blogId)],
      });
    }
    return okResult({ status: ResultSuccessStatus.Ok, data: blog });
  }
  async createBlog(bodyBlog: BlogInputModel): Promise<SuccessResult<string>> {
    const blog = BlogModel.createBlog(bodyBlog);
    await this.blogsRepository.save(blog);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: blog._id.toString(),
    });
  }
  async updateBlog(blogId: string, bodyBlog: BlogInputModel): Promise<Result<null>> {
    const blog = await this.getBlog(blogId);
    if (isError(blog)) return blog;
    blog.data.update(bodyBlog);
    await this.blogsRepository.save(blog.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async deleteBlog(blogId: string): Promise<Result<null>> {
    const blog = await this.getBlog(blogId);
    if (isError(blog)) return blog;
    await this.blogsRepository.deleteBlog(blogId);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
