import { config } from "../../../../core/config/setup.config";

export const USER_REACTION_ROUTER = {
  ROOT: "/user-reaction",
} as const;

export const USER_ROUTER_PATH = `${config.basePath}${USER_REACTION_ROUTER.ROOT}`;
