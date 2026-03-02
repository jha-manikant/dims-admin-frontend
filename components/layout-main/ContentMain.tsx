interface IContentMainProps {
  children: React.ReactNode;
}

function ContentMain({ children }: IContentMainProps) {
  return (
    <main className="p-6 overflow-x-hidden overflow-y-auto">{children}</main>
  );
}

export default ContentMain;
