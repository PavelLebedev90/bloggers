import { HydratedDocument } from "mongoose";
import { PostInputModel } from "../types/posts-input.type";
import { BlogFieldsByPost, PostDBModel } from "../types/posts-db.type";
import { PostModel } from "./posts.domain";
import { BlogDocumentModel } from "../../blogs/domain/blogs.entity";

export type PostDocumentModel = HydratedDocument<PostDBModel, PostMethods>;

export interface PostMethods {
  update(dto: PostInputModel, blogFields: BlogFieldsByPost): void;
}

export class PostEntity implements PostMethods {
  private constructor(
    public content: string,
    public shortDescription: string,
    public title: string,
    public blogId: string,
    public blogName: string,
  ) {}

  static createPost(dto: PostInputModel, blogFields: BlogFieldsByPost): PostDocumentModel {
    const postDTO = this.postToDBMapper(dto, blogFields);
    const post = new PostModel({ ...postDTO, createdAt: new Date() });
    return post;
  }
  static getBlogFieldsByPost(blog: BlogDocumentModel): BlogFieldsByPost {
    return {
      blogId: blog._id.toString(),
      blogName: blog.name,
    };
  }
  update(dto: PostInputModel, blogFields: BlogFieldsByPost) {
    const postDTO = PostEntity.postToDBMapper(dto, blogFields);
    Object.assign(this, postDTO);
  }

  private static postToDBMapper(
    post: PostInputModel,
    blogFields: BlogFieldsByPost,
  ): Omit<PostDBModel, "createdAt"> {
    return {
      blogId: blogFields.blogId,
      blogName: blogFields.blogName,
      content: post.content,
      shortDescription: post.shortDescription,
      title: post.title,
    };
  }
}
