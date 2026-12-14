import { WithId } from "mongodb";
import { PostDBModel, PostWithReactions } from "../types/posts-db.type";
import { PostOutputModel } from "../types/posts-output.type";
import { PostReactionDBModel } from "../../reactions/post-reaction/types/post-reaction-db.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { defaultPostReaction, defaultUserReaction } from "../const/reaction.const";
import { UserReactionDBModel } from "../../reactions/user-reaction/types/user-reaction-db.type";

const newestLikesToOutputMapper = (newestLikes: WithId<UserReactionDBModel>[]) => {
  return newestLikes.map((like) => ({
    addedAt: like.addedAt,
    userId: like.userId,
    login: like.login,
  }));
};

export const postToOutputMapper = (
  post: WithId<PostDBModel>,
  postReaction: Omit<PostReactionDBModel, "postId"> = defaultPostReaction,
  userReactionStatus: ReactionStatus = defaultUserReaction,
  newestLikes: WithId<UserReactionDBModel>[] = [],
): PostOutputModel => {
  const { _id, blogId, blogName, content, shortDescription, title, createdAt } = post;
  return {
    id: _id.toString(),
    blogId,
    blogName,
    content,
    shortDescription,
    title,
    createdAt,
    extendedLikesInfo: {
      dislikesCount: postReaction.dislikesCount,
      likesCount: postReaction.likesCount,
      myStatus: userReactionStatus,
      newestLikes: newestLikesToOutputMapper(newestLikes),
    },
  };
};

export const postsToOutputMapper = (dbData: WithId<PostWithReactions>[]) => {
  return dbData.map((post) =>
    postToOutputMapper(
      post,
      post.postReaction,
      post.userReaction?.reactionStatus,
      post.newestLikes,
    ),
  );
};
