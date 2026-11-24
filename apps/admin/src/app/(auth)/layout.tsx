import { Logo } from "@ferror/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm bg-bone p-8">
        <div className="mb-8 flex items-center gap-2">
          <Logo className="h-4 w-auto" />
          <span className="text-[10px] tracking-widest text-stone uppercase">Admin</span>
        </div>
        {children}
      </div>
    </div>
  );
}
