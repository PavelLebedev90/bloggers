import { Request } from "express";
export type MetaRequest = ReturnType<typeof collectMetaRequest>;

export const collectMetaRequest = (req: Request) => {
  return {
    ip: req.ip?.toString()?.trim() || "",
    userAgent: req.headers["user-agent"]?.toString()?.trim() || "Unknown device",
    originalUrl: req.originalUrl?.toString()?.trim() || "",
    baseUrl: req.baseUrl?.toString()?.trim() || "",
    method: req.method?.toString()?.trim() || "",
  };
};
