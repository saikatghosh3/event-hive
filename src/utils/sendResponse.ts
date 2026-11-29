import type { Response } from "express";

type TReponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
};

const sendResponse = <T>(res: Response, data: TReponse<T>) => {
  const body: Record<string, unknown> = {
    success: data.success,
    message: data.message,
  };

  if ("data" in data) {
    body.data = data.data;
  }

  if ("errors" in data) {
    body.errors = data.errors;
  }

  res.status(data.statusCode).json(body);
};

export default sendResponse;
