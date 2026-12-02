import type { Metadata } from "next";
import { NavLabClient } from "@/app/nav-lab/nav-lab-client";
import { navLabRobots } from "@/lib/nav-lab";

export const metadata: Metadata = {
  title: "Navigation studies",
  robots: navLabRobots,
};

export default function NavLabPage() {
  return <NavLabClient />;
}
