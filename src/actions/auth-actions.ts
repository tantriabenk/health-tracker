"use server";

import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  createSessionCookie,
  verifyAppPassword,
} from "@/lib/auth";

export interface LoginActionState {
  error: string | null;
}

const FAILED_LOGIN_DELAY_MS = 600;

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const rawPassword = formData.get("password");
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (password.trim().length === 0) {
    return { error: "Masukkan kata sandi terlebih dahulu." };
  }

  const isValid = verifyAppPassword(password);

  if (!isValid) {
    // Slow down brute-force attempts without exposing failure specifics.
    await new Promise((resolve) => setTimeout(resolve, FAILED_LOGIN_DELAY_MS));
    return { error: "Kata sandi belum sesuai. Silakan coba lagi." };
  }

  await createSessionCookie();
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
