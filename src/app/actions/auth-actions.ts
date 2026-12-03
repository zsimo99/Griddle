"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  clearAdminCookie,
  clientKeyFromHeaders,
  setAdminCookie,
} from "@/lib/auth";

export interface LoginState {
  error?: string;
  username?: string;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim().slice(0, 100);
  const password = String(formData.get("password") ?? "").slice(0, 200);

  if (!username || !password) {
    return { error: "Please enter your username and password.", username };
  }

  const result = await authenticateAdmin(
    username,
    password,
    clientKeyFromHeaders(await headers())
  );
  if (!result.ok) {
    return { error: result.error, username };
  }

  await setAdminCookie(result.token);
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminCookie();
  redirect("/admin/login");
}
