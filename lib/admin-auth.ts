import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE_NAME = "lead_form_admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 8;

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function isAdminPassword(password: string) {
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredPassword) {
    return false;
  }

  return safeEqual(password, configuredPassword);
}

export function createAdminSessionToken() {
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredPassword) {
    throw new Error("ADMIN_PASSWORD is not configured.");
  }

  const issuedAt = Math.floor(Date.now() / 1000).toString();
  return `${issuedAt}.${sign(issuedAt, configuredPassword)}`;
}

export function verifyAdminSessionToken(token?: string) {
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredPassword || !token) {
    return false;
  }

  const [issuedAt, signature] = token.split(".");
  const issuedAtSeconds = Number(issuedAt);
  const nowSeconds = Math.floor(Date.now() / 1000);

  if (!issuedAt || !signature || !Number.isFinite(issuedAtSeconds)) {
    return false;
  }

  if (nowSeconds - issuedAtSeconds > ADMIN_COOKIE_MAX_AGE) {
    return false;
  }

  return safeEqual(signature, sign(issuedAt, configuredPassword));
}
