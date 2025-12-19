"use client";

import { usePathname } from "next/navigation";
import Navigation from "@/components/Navigation";
import WhatsAppButton from "@/components/WhatsAppButton";
import PageTransition from "@/components/PageTransition";
import DynamicFavicon from "@/components/DynamicFavicon";

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith("/admin");

  return (
    <>
      <DynamicFavicon />
      {isAdminPage ? (
        children
      ) : (
        <>
          <Navigation />
          <PageTransition>{children}</PageTransition>
          <WhatsAppButton />
        </>
      )}
    </>
  );
}
