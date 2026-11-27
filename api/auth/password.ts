import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const format = "scrypt:32768:8:3";

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) return reject(error);
      resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);
  return `${format}:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, hash: string | undefined) {
  const match = hash?.match(/^scrypt:32768:8:3:([a-f0-9]{32}):([a-f0-9]{128})$/);
  const key = await deriveKey(password, match?.[1] ?? "0".repeat(32));
  return !!match && timingSafeEqual(key, Buffer.from(match[2], "hex"));
}
