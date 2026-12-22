import "server-only";

import { cookies } from "next/headers";
import { userSchema } from "@/lib/schemas/user";

export async function getServerUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token");

  if (!accessToken) {
    return null;
  }

  const response = await fetch(`${process.env.BACKEND_INTERNAL_URL}/auth/me`, {
    headers: {
      Cookie: `access_token=${accessToken.value}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  return userSchema.parse(await response.json());
}
