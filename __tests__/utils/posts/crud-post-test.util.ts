import request, { Test } from "supertest";
import { POSTS_ROUTER_PATH } from "../../../src/modules/posts/const/posts-router-path.const";
import { PostInputModel } from "../../../src/modules/posts/types/posts-input.type";
import { app } from "../../consts/express.const";
import { requestWithAuthHeader } from "../middlewares/request-auth-header.middleware";

export type PostInputModelTestDto = {
  [K in keyof PostInputModel]?: unknown;
};

export const createPost = (post: PostInputModelTestDto): Test => {
  return requestWithAuthHeader(app).post(POSTS_ROUTER_PATH).send(post);
};
export const getPostById = (id: string): Test => {
  return request(app).get(`${POSTS_ROUTER_PATH}/${id}`);
};
export const updatePostLikeStatus = (
  postId: string,
  body: { likeStatus?: unknown },
  accessToken?: string,
): Test => {
  const test = request(app).put(`${POSTS_ROUTER_PATH}/${postId}/like-status`);
  if (accessToken) {
    test.set("Authorization", `Bearer ${accessToken}`);
  }
  return test.send(body);
};
export const updatePostById = (id: string, post: PostInputModelTestDto): Test => {
  return requestWithAuthHeader(app).put(`${POSTS_ROUTER_PATH}/${id}`).send(post);
};
export const deletePostById = (id: string): Test => {
  return requestWithAuthHeader(app).delete(`${POSTS_ROUTER_PATH}/${id}`);
};
