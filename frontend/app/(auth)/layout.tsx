type AuthLayoutProps = {
  children: React.ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen w-full p-0 md:flex md:p-4 md:items-center md:justify-center">
      {children}
    </main>
  );
}
