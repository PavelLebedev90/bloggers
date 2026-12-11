import { PipelineStage } from "mongoose";
import { UserReactionModel } from "../../../likes/user-reaction/domain/user-reaction.domain";
import { ObjectId } from "mongodb";
import { PostReactionModel } from "../../../likes/post-reaction/domain/post-reaction.domain";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";

export const getPostAggregate = (postId: string, userId?: string) => {
  return [{ $match: { _id: new ObjectId(postId) } }, ...getPostReactionsAggregate(userId)];
};

export const getPostReactionsAggregate = (userId?: string) => {
  const pipeline: PipelineStage.FacetPipelineStage[] = [
    {
      $lookup: {
        from: PostReactionModel.collection.name,
        let: { postId: { $toString: "$_id" } },
        pipeline: [{ $match: { $expr: { $eq: ["$postId", "$$postId"] } } }, { $limit: 1 }],
        as: "postReaction",
      },
    },
    {
      $unwind: {
        path: "$postReaction",
        preserveNullAndEmptyArrays: true,
      },
    },
  ];

  if (userId) {
    pipeline.push(
      {
        $lookup: {
          from: UserReactionModel.collection.name,
          let: {
            targetPostReactionIdStr: { $toString: "$postReaction._id" },
          },
          pipeline: [
            {
              $match: {
                userId,
                $expr: { $eq: ["$reactionId", "$$targetPostReactionIdStr"] },
              },
            },
            { $limit: 1 },
          ],
          as: "userReaction",
        },
      },
      {
        $unwind: {
          path: "$userReaction",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: UserReactionModel.collection.name,
          let: {
            targetPostReactionIdStr: { $toString: "$postReaction._id" },
          },
          pipeline: [
            {
              $match: {
                reactionStatus: ReactionStatus.Like,
                $expr: { $eq: ["$reactionId", "$$targetPostReactionIdStr"] },
              },
            },
            { $sort: { addedAt: -1 } },
            { $limit: 3 },
          ],
          as: "newestLikes",
        },
      },
    );
  }
  return pipeline;
};
