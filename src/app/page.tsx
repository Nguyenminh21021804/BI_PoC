import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/dashboard/business-reports?tab=tong-quan&tinh=83&nam=2024");
}
