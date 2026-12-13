import type { Request, Response, NextFunction } from "express";
import { JweKidError, JWEAdapter, JWEType } from "../../adapters/jwe.adapter";
import { errors } from "jose";
import { failUnauthorized } from "../../utils/formatters/result/send-result.formatter";
import { WithId } from "mongodb";
import { UserDBModel } from "../../../modules/users/types/users-db.type";

export const SESSION_COOKIE = "session";

export async function bearerJWEAuthorizationMiddleWare(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return failUnauthorized(res);
  }

  const [title, token] = authHeader.split(" ");
  if (title !== "Bearer" || !token) {
    return failUnauthorized(res);
  }

  try {
    const jweAdapter = new JWEAdapter();
    const { payload, kidStatus } = await jweAdapter.decryptSession(token, JWEType.ACCESS);

    if (kidStatus === "deprecated") {
      const freshToken = await jweAdapter.reencrypt(payload, JWEType.ACCESS);
      res.setHeader("X-Access-Token", freshToken);
    }
    req.userSession = payload.user as WithId<UserDBModel>;
    next();
  } catch (err) {
    if (err instanceof JweKidError) {
      return failUnauthorized(res);
    }
    if (err instanceof errors.JOSEError) {
      return failUnauthorized(res);
    }
    return failUnauthorized(res);
  }
}
