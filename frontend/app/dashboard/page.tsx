import { Suspense } from "react";
import { getServerUser } from "@/lib/server-auth";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/auth/logout-button";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Загрузка Dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getServerUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Добро пожаловать, {user.email}!</p>
      <LogoutButton />
    </main>
  );
}
