import { connection } from "next/server";
import { current } from "@/lib/student";
import { redirect } from "next/navigation";
export default async function Guard({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const result = await current();
  if (!(result instanceof Response)) redirect("/dashboard");
  if (result.status !== 404) redirect("/account");
  return children;
}
