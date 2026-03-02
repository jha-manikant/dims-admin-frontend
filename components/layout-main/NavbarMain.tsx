import { Typography } from "../ui/typography";

function NavbarMain() {
  return (
    <nav className="h-14 border-b flex items-center px-6">
      <Typography as="h1" size="xl">
        DIMS Admin
      </Typography>
    </nav>
  );
}

export default NavbarMain;
