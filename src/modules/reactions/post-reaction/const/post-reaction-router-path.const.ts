import { config } from "../../../../core/config/setup.config";

export const POST_REACTION_ROUTER = {
  ROOT: "/post-reaction",
} as const;

export const POST_ROUTER_PATH = `${config.basePath}${POST_REACTION_ROUTER.ROOT}`;
