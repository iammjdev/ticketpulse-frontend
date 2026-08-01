import ClientNavbar from "@/components/client/ClientNavbar";
import ClientFooter from "@/components/client/ClientFooter";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full flex flex-col bg-surface text-ink">
      <ClientNavbar />
      <main className="flex-1">{children}</main>
      <ClientFooter />
    </div>
  );
}
