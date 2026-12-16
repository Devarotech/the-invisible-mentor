"use server";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function enter(_: string, form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const signup = form.get("mode") === "register";
  if (
    !email ||
    email.length > 254 ||
    password.length > 128 ||
    password.length < (signup ? 12 : 1)
  )
    return "Check your email and password length.";
  try {
    const client = auth();
    const response = signup
      ? await client.signUp.email({ email, password, name: "Student" })
      : await client.signIn.email({ email, password });
    if (response.error)
      return "Could not continue. Check your details or try signing in.";
    if (signup && !response.data?.token)
      return "Check your email for verification, then sign in.";
  } catch {
    return "Account service unavailable. Please try again later.";
  }
  redirect("/dashboard");
}
export async function leave() {
  try {
    const result = await auth().signOut();
    if (result.error) throw new Error();
  } catch {
    throw new Error("Sign-out failed. Retry before leaving this device.");
  }
  redirect("/account");
}
