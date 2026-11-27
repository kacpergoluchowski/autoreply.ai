import { Pool } from "pg";

let pool: Pool | undefined;

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Brak DATABASE_URL");
  }

  return (pool ??= new Pool({ connectionString, connectionTimeoutMillis: 5000 }));
}
