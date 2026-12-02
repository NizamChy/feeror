/** Re-mounts on every route change, so each page eases in instead of popping. */
export default function DashTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
