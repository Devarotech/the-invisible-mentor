import { connection } from "next/server";
import Link from "next/link";
import { services } from "@/lib/services";
import Account from "./form";

export default async function AccountPage() {
  await connection();
  if (services()) return <Account />;
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <div className="mx-auto max-w-md">
        <p className="text-blue-300">The Invisible Mentor</p>
        <h1 className="my-6 text-3xl font-bold">Student accounts are paused</h1>
        <p className="mb-6 text-slate-300">
          Sign-in and registration are unavailable in this environment. No
          student details are needed.
        </p>
        <Link href="/" className="underline">
          Return home
        </Link>
      </div>
    </main>
  );
}
