import { NextFunction, Request, Response } from "express";
import { JWTAdapter, JWTType } from "../../adapters/jwt.adapter";

const emptyUserSession = {
  userId: undefined,
};

export const userIdByTokenMiddleWare = async (
  req: Request,
  __res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    req.userSession = emptyUserSession;
    next();
    return;
  }

  const [title, token] = authHeader.split(" ");
  if (title !== "Bearer" || !token) {
    req.userSession = emptyUserSession;
    next();
    return;
  }
  try {
    const jwtAdapter = new JWTAdapter();
    const userSession = await jwtAdapter.getPayloadByToken(token, JWTType.ACCESS);

    req.userSession = {
      userId: userSession.userId,
    };
  } catch (__e) {
    req.userSession = emptyUserSession;
    next();
    return;
  }

  next();
};
