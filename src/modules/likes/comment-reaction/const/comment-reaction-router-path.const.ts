import { config } from "../../../../core/config/setup.config";

export const COMMENT_REACTION_ROUTER = {
  ROOT: "/comment-reaction",
} as const;

export const COMMENT_ROUTER_PATH = `${config.basePath}${COMMENT_REACTION_ROUTER.ROOT}`;
