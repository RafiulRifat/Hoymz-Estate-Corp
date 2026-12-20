import { PrismaClient } from "@prisma/client";
// This deployment deliberately never falls back to the old DATABASE_URL.
export function connect(uri = process.env.MONGODB_URI) {
  if (!uri) return null;
  const url = new URL(uri);
  if (!url.pathname || url.pathname === "/") url.pathname = "/hoymz_v2";
  url.searchParams.set("serverSelectionTimeoutMS", "4500");
  return new PrismaClient({ datasourceUrl: url.toString(), log: [] });
}
