import { env } from "cloudflare:workers";
import { handle } from "../../../db/desk.mjs";
import accounts from "../../../db/accounts.json";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return handle(request, env.DB, accounts);
}
export const POST = GET;
