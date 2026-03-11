import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function SectionCard({ title, children, className }: SectionCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-gray-300 bg-white overflow-hidden",
        className
      )}
    >
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-300">
        <h3 className="text-sm font-semibold text-dims-text-dark">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

interface SubSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function SubSection({ title, children, className }: SubSectionProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        {title}
      </p>
      {children}
    </div>
  );
}
