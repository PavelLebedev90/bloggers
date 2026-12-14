import { HydratedDocument } from "mongoose";
import { BlogInputModel } from "../types/blogs-input.type";
import { BlogModel } from "./blogs.domain";
import { BlogDBModel } from "../types/blogs-db.type";

export type BlogDocumentModel = HydratedDocument<BlogDBModel, BlogMethods>;

export interface BlogMethods {
  update(dto: BlogInputModel): void;
}

export class BlogEntity implements BlogMethods {
  private constructor(
    public name: string,
    public description: string,
    public websiteUrl: string,
  ) {}

  static createBlog(dto: BlogInputModel): BlogDocumentModel {
    const blog = new BlogModel({
      name: dto.name,
      description: dto.description,
      websiteUrl: dto.websiteUrl,
      createdAt: new Date(),
      isMembership: false,
    });
    return blog;
  }

  update(dto: BlogInputModel) {
    this.name = dto.name;
    this.description = dto.description;
    this.websiteUrl = dto.websiteUrl;
  }
}
