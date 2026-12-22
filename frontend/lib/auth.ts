import { apiFetch } from "@/lib/api";
import { registerSchema, loginSchema } from "@/lib/schemas/auth";
import { userSchema } from "@/lib/schemas/user";
import type { ZodType } from "zod";

async function authenticate<T extends ZodType>(path: string, schema: T, data: unknown) {
  const validatedData = schema.parse(data);

  const response = await apiFetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validatedData),
  });

  return userSchema.parse(response);
}

export async function registerUser(data: unknown) {
  return authenticate("/auth/register", registerSchema, data);
}

export async function loginUser(data: unknown) {
  return authenticate("/auth/login", loginSchema, data);
}

export async function getCurrentUser() {
  const response = await apiFetch("/auth/me", {
    method: "GET",
  });

  return userSchema.parse(response);
}

export async function logoutUser() {
  await apiFetch("/auth/logout", {
    method: "POST",
  });
}
