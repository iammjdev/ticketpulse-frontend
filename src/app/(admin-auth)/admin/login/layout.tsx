export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-surface text-ink p-6">
            {children}
        </div>
    );
}
