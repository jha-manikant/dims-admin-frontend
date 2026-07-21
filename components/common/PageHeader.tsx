import { cn } from "@/lib/utils";
import { Typography } from "../ui/typography";

interface IPageHeaderProps {
  pageTitle: string;
  actions?: React.ReactNode[];
  containerClassName?: string;
}

function PageHeader({
  pageTitle,
  actions,
  containerClassName,
}: IPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between mb-6",
        containerClassName
      )}
    >
      <div>
        <Typography as="h2" size="xl" className="font-semibold">
          {pageTitle}
        </Typography>
      </div>
      {!!actions && actions.length > 0 && (
        <div>
          {actions.map((action, index) => (
            <div key={index}>{action}</div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
