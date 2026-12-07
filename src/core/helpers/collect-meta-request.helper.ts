import { Request } from "express";
export type MetaRequest = ReturnType<typeof collectMetaRequest>;

export const collectMetaRequest = (req: Request) => {
  const path = ((req.route as { path?: string })?.path as string)?.toString()?.trim() || "";
  return {
    ip: req.ip?.toString()?.trim() || "",
    userAgent: req.headers["user-agent"]?.toString()?.trim() || "Unknown device",
    originalUrl: req.originalUrl?.toString()?.trim() || "",
    url: `${req.baseUrl?.toString()?.trim() || ""}${path}`,
    method: req.method?.toString()?.trim() || "",
  };
};
