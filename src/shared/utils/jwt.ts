import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import { AuthError } from "@/shared/utils/errors";
import { env } from "@/core/config/env";

const JWT_SECRET = env.JWT_SECRET;

const getSecretKey = (): Uint8Array => {
  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw AuthError("api.modules.auth.validation.invalid_jwt_secret");
  }
  return new TextEncoder().encode(JWT_SECRET);
};

export interface TokenPayload {
  id: string | number;
  email: string;
  [key: string]: any;
}

export const createToken = async (payload: TokenPayload): Promise<string> => {
  const secretKey = getSecretKey();
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + (Number(env.JWT_EXPIRES_IN) || 86400); // default 1 day

  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(nowSec)
    .setExpirationTime(expSec)
    .sign(secretKey);
};

export const verifyToken = async (token: string): Promise<TokenPayload> => {
  const secretKey = getSecretKey();
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload as TokenPayload;
  } catch {
    throw AuthError("api.modules.auth.validation.invalid_token");
  }
};