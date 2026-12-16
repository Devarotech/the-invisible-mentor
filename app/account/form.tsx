"use client";
import { useActionState, useState } from "react";
import { enter, leave } from "./actions";
export default function Account() {
  const [register, toggle] = useState(false);
  const [message, submit, pending] = useActionState(enter, "");
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <div className="mx-auto max-w-md">
        <p className="text-blue-300">The Invisible Mentor</p>
        <h1 className="my-6 text-3xl font-bold">
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <form action={submit} className="grid gap-5">
          <input
            type="hidden"
            name="mode"
            value={register ? "register" : "login"}
          />
          <label>
            Email
            <input
              className="mt-2 w-full rounded-xl border p-3"
              required
              type="email"
              autoComplete="email"
              name="email"
              maxLength={254}
            />
          </label>
          <label>
            Password {register && "(12 characters minimum)"}
            <input
              className="mt-2 w-full rounded-xl border p-3"
              required
              type="password"
              name="password"
              minLength={register ? 12 : 1}
              maxLength={128}
              autoComplete={register ? "new-password" : "current-password"}
            />
          </label>
          {message && <p role="alert">{message}</p>}
          <button
            disabled={pending}
            className="rounded-full bg-blue-600 p-3 font-bold"
          >
            {pending ? "Please wait…" : register ? "Register" : "Sign in"}
          </button>
        </form>
        <button
          disabled={pending}
          className="my-6 text-blue-300"
          onClick={() => toggle(!register)}
        >
          {register
            ? "Already registered? Sign in"
            : "New here? Create an account"}
        </button>
        <p className="text-sm text-slate-400">
          Pilot for adult testers. Use a nickname and leave out school names and
          contact details from study goals. Sign out on shared devices.
        </p>
        <form action={leave}>
          <button className="mt-5 underline">Sign out of this browser</button>
        </form>
      </div>
    </main>
  );
}
