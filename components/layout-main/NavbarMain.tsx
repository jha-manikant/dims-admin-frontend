import { Typography } from "../ui/typography";
import UserMenu from "./UserMenu";

function NavbarMain() {
  return (
    <nav className="h-14 border-b flex items-center justify-between px-6">
      <Typography as="h1" size="xl">
        DIMS Admin
      </Typography>
      <UserMenu />
    </nav>
  );
}

export default NavbarMain;
