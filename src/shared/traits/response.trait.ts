import { Response } from "express";
import { makeCode, RESP_TYPE } from "@/shared/constants/response-code";

export class ResponseTrait {
  static success(
    res: Response,
    {
      module,
      httpCode,
      statusLabel,
      message,
      data,
    }: {
      module: string;
      httpCode: number;
      statusLabel: string;
      message: string;
      data?: any;
    }
  ) {
    const code = makeCode(RESP_TYPE.SUCCESS, module, httpCode, statusLabel);

    return res.status(httpCode).json({
      code,
      success: true,
      message,
      data: data ?? null,
    });
  }

  static error(
    res: Response,
    {
      module,
      httpCode,
      statusLabel,
      message,
      errors,
      data,
    }: {
      module: string;
      httpCode: number;
      statusLabel: string;
      message: string;
      errors?: any;
      data?: any;
    }
  ) {
    const code = makeCode(RESP_TYPE.ERROR, module, httpCode, statusLabel);

    const response: any = {
      code,
      success: false,
      message,
    };

    if (errors) response.errors = errors;
    if (data) response.data = data;

    return res.status(httpCode).json(response);
  }
}