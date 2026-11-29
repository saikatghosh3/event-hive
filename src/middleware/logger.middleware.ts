import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";

const logPath = path.resolve(process.cwd(), "logger.txt");

const requestLogger = (req: Request, _res: Response, next: NextFunction) => {
  const entry = `Method : ${req.method} | URL : ${req.originalUrl} | Time : ${Date.now()}\n\n`;
  fs.appendFile(logPath, entry, () => {});
  next();
};

export const loggerMiddleware = { requestLogger };
