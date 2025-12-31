import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserRoles } from "@/actions/master-data";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userRoles = await getUserRoles(session.user.id);

  return (
    <SidebarProvider>
      <AppSidebar
        userRoles={userRoles}
        userName={session.user.name}
        userEmail={session.user.email}
      />
      <SidebarInset>
        <AppHeader userId={session.user.id} />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
