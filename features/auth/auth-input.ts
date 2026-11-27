export const maxEmailLength = 254;

export function readFormString(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value : null;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hasValidPasswordLength(password: string, minimum: number) {
  return password.length >= minimum && password.length <= 128;
}
