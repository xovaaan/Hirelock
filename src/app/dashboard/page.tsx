import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getCompanyForUser } from "@/app/actions";


export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const userCompany = await getCompanyForUser();

  if (!userCompany) {
    redirect("/onboarding");
  }

  redirect(`/dashboard/${userCompany.slug}/candidates`);
}
