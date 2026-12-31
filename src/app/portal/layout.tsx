import { BottomNav } from "./_components/bottom-nav";

export default function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <BottomNav />
    </>
  );
}
