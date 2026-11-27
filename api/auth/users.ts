import { getDatabase } from "@/api/db";

export async function findUserByEmail(email: string) {
  const { rows } = await getDatabase().query<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM public.users WHERE email = $1",
    [email],
  );
  return rows[0];
}

export async function createUser(login: string, email: string, passwordHash: string) {
  const result = await getDatabase().query(
    `INSERT INTO public.users (login, email, password_hash)
     VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [login, email, passwordHash],
  );
  return result.rowCount === 1;
}
