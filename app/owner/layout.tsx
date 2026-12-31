import { redirect } from "next/navigation";
import { getCurrentUser } from "@/app/lib/auth";
import { OwnerShell } from "./OwnerShell";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/");

  return <OwnerShell name={user.name}>{children}</OwnerShell>;
}