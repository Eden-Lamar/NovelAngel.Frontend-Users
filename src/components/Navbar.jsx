import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/navbar";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown";
import { Avatar } from "@heroui/avatar";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "@heroui/button";
import { GiTwoCoins, GiTrophy } from "react-icons/gi";
import { useState, useEffect } from "react";
import { CiCloudMoon } from "react-icons/ci";
import { PiCloudSun, PiSparkleFill } from "react-icons/pi";
import { RiShieldStarLine, RiHome5Line, RiHome5Fill, RiBookOpenLine, RiBookOpenFill, RiCompass3Line, RiCompass3Fill, RiGiftLine, RiGiftFill } from "react-icons/ri";
import { useAuth } from "../context/useAuth";
import NewBadge from "./NewBadge";

function NavbarSticky() {
  const location = useLocation();

  // GET THE ENV VARIABLE
  const adminAppUrl = import.meta.env.VITE_ADMIN_APP_URL;

  // Initialize theme from localStorage or system preference
  const getInitialTheme = () => {
    const stored = localStorage.getItem("theme");
    if (stored) return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Check if current route is the book reader page
  const isBookReaderPage =
    location.pathname.includes("/book/") && location.pathname.includes("/chapter");

  const { auth, logout, isAuthenticated } = useAuth();

  const user = auth?.user;
  const isAdmin = user?.role === "admin";
  const coins = user?.coinBalance;
  const bonusCoins = user?.bonusCoinBalance ?? 0;
  const avatar = user?.avatar;

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Menu items with icons for mobile bottom navigation
  const baseMenuItems = [
    { name: "Home", path: "/", icon: RiHome5Line, activeIcon: RiHome5Fill },
    { name: "Novels", path: "/novels", icon: RiBookOpenLine, activeIcon: RiBookOpenFill },
    { name: "Genres", path: "/genres", icon: RiCompass3Line, activeIcon: RiCompass3Fill },
    { name: "Rewards", path: "/rewards", icon: RiGiftLine, activeIcon: RiGiftFill, isNew: true, badgeVariant: "brand" },
    { name: "Leaderboard", path: "/leaderboard", icon: GiTrophy, activeIcon: GiTrophy, isNew: true, badgeVariant: "crimson" },
    { name: "Buy Coins", path: "/buy-coins", icon: GiTwoCoins, activeIcon: GiTwoCoins },
  ];

  const menuItems = isAdmin
    ? baseMenuItems.filter((item) => item.name !== "Buy Coins" && item.name !== "Rewards")
    : baseMenuItems;

  return (
    <>
      <Navbar
        position={isBookReaderPage ? "static" : "sticky"}
        classNames={{
          wrapper: "px-4 md:px-8 max-w-full",
        }}
      >
        {/* Mobile Logo - Left aligned */}
        <NavbarContent className="md:hidden" justify="start">
          <NavbarBrand as={Link} to="/" className="group">
            <img
              src="https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-lady-only-compressed.png"
              alt="Novel Angel Logo"
              className="h-14 w-auto mr-1 group-hover:scale-110"
            />
          </NavbarBrand>
        </NavbarContent>

        {/* Desktop Logo */}
        <NavbarContent className="hidden md:flex" justify="start">
          <NavbarBrand as={Link} to="/" className="group">
            <img
              src="https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-lady-only-compressed.png"
              alt="Novel Angel Logo"
              className="h-18 w-auto mr-1 group-hover:scale-105"
            />
            <img
              src="https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-text-only-compressed.png"
              alt="Novel Angel Logo"
              className="h-10 w-auto mr-1 group-hover:scale-105"
            />
          </NavbarBrand>
        </NavbarContent>

        {/* Desktop Navigation Links */}
        <NavbarContent justify="center" className="hidden md:flex gap-4 flex-1">
          {menuItems.map((item) => (
            <NavbarItem key={item.path}>
              <NewBadge show={item.isNew} variant={item.badgeVariant || "brand"}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `text-base font-medium px-3 rounded-md transition-colors ${
                      isActive
                        ? "text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500"
                        : "text-gray-500 hover:text-gold"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              </NewBadge>
            </NavbarItem>
          ))}
        </NavbarContent>

        {/* Mobile - Avatar Dropdown (show only if logged in) */}
        {isAuthenticated && (
          <NavbarContent className="md:hidden" justify="end">
            <NavbarItem>
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Avatar
                    as="button"
                    name={user?.username}
                    size="sm"
                    radius="sm"
                    src={avatar}
                  />
                </DropdownTrigger>
                <DropdownMenu aria-label="Profile Actions" variant="flat">
                  <DropdownItem key="profile" className="h-14 gap-2">
                    <p className="font-semibold">Signed in as</p>
                    <p className="font-semibold">{user?.email}</p>
                  </DropdownItem>

                  {isAdmin ? (
                    <DropdownItem key="admin-status" className="h-10 gap-2">
                      <div className="flex items-center gap-2">
                        <RiShieldStarLine className="text-lg text-amber-500" />
                        <span className="font-semibold text-amber-500">Admin</span>
                      </div>
                    </DropdownItem>
                  ) : (
                    <DropdownItem key="coins" as={Link} to="/rewards" className="h-12 gap-2">
                      <div className="flex items-center justify-between w-full">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <GiTwoCoins className="text-lg text-gold" />
                          {coins?.toLocaleString() ?? 0} Coins
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-cyan-500">
                          <PiSparkleFill aria-hidden="true" className="text-sm" />
                          {bonusCoins.toLocaleString()} Bonus
                        </span>
                      </div>
                    </DropdownItem>
                  )}

                  <DropdownItem key="theme" onClick={toggleTheme}>
                    <div className="flex items-center gap-2">
                      {theme === "light" ? (
                        <>
                          <CiCloudMoon className="text-xl" />
                          <span>Dark Mode</span>
                        </>
                      ) : (
                        <>
                          <PiCloudSun className="text-xl" />
                          <span>Light Mode</span>
                        </>
                      )}
                    </div>
                  </DropdownItem>

                  {isAdmin && (
                    <DropdownItem
                      key="admin-dashboard"
                      as="a"
                      href={adminAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500"
                    >
                      Go to Admin App
                    </DropdownItem>
                  )}

                  <DropdownItem key="my-profile" as={Link} to="/profile">
                    My Profile
                  </DropdownItem>
                  <DropdownItem key="library" as={Link} to="/library">
                    My Library
                  </DropdownItem>
                  {!isAdmin && (
                    <DropdownItem key="rewards" as={Link} to="/rewards">
                      Rewards Hub
                    </DropdownItem>
                  )}
                  <DropdownItem key="logout" color="danger" onClick={logout}>
                    Log Out
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </NavbarItem>
          </NavbarContent>
        )}

        {/* Mobile - Login/Register Buttons if not logged in */}
        {!isAuthenticated && (
          <NavbarContent className="md:hidden gap-2" justify="end">
            <NavbarItem>
              <Button
                as={Link}
                onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)}
                to="/login"
                color="primary"
                variant="flat"
                radius="md"
                size="sm"
              >
                Login
              </Button>
            </NavbarItem>
            <NavbarItem>
              <Button
                as={Link}
                onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)}
                to="/signup"
                color="danger"
                variant="solid"
                radius="md"
                size="sm"
              >
                Register
              </Button>
            </NavbarItem>
          </NavbarContent>
        )}

        {/* Desktop - Right Side Icons */}
        <NavbarContent className="hidden md:flex gap-4 items-center" justify="end">
          <NavbarItem>
            <Button
              color="primary"
              variant="light"
              radius="md"
              size="sm"
              isIconOnly
              onClick={toggleTheme}
            >
              {theme === "light" ? (
                <CiCloudMoon className="text-2xl" />
              ) : (
                <PiCloudSun className="text-2xl" />
              )}
            </Button>
          </NavbarItem>

          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <NavbarItem className="flex items-center gap-1">
                  <RiShieldStarLine className="text-lg text-amber-500" />
                  <span className="text-sm font-semibold text-amber-500">Admin</span>
                </NavbarItem>
              ) : (
                <NavbarItem>
                  <div className="flex items-center rounded-full border border-divider bg-content2/60 p-0.5">
                    <Link
                      to="/buy-coins"
                      title="Purchased coins (never expire). Tap to buy more"
                      aria-label={`${coins?.toLocaleString() ?? 0} purchased coins. Buy more`}
                      className="group flex items-center gap-1.5 rounded-full py-1 pl-2.5 pr-2 transition-colors hover:bg-gold/10"
                    >
                      <GiTwoCoins aria-hidden="true" className="text-lg text-gold" />
                      <span className="text-sm font-bold tabular-nums">{coins?.toLocaleString() ?? 0}</span>
                      
                    </Link>

                    <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-divider" />

                    <Link
                      to="/rewards"
                      title="Bonus coins (expire monthly)"
                      aria-label={`${bonusCoins.toLocaleString()} bonus coins. Open rewards`}
                      className="flex items-center gap-1.5 rounded-full py-1 pl-2 pr-3 transition-colors hover:bg-cyan-500/10"
                    >
                      <PiSparkleFill aria-hidden="true" className="text-base text-cyan-500" />
                      <span className="text-sm font-bold tabular-nums text-cyan-500">{bonusCoins.toLocaleString()}</span>
                    </Link>
                  </div>
                </NavbarItem>
              )}

              <NavbarItem>
                <Dropdown placement="bottom-end">
                  <DropdownTrigger>
                    <Avatar
                      as="button"
                      name={user?.username}
                      size="sm"
                      radius="sm"
                      src={avatar}
                    />
                  </DropdownTrigger>
                  <DropdownMenu aria-label="Profile Actions" variant="flat">
                    <DropdownItem key="profile" className="h-14 gap-2">
                      <p className="font-semibold">Signed in as</p>
                      <p className="font-semibold">{user?.email}</p>
                    </DropdownItem>

                    {isAdmin && (
                      <DropdownItem
                        key="admin-dashboard"
                        as="a"
                        href={adminAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500"
                      >
                        Go to Admin App
                      </DropdownItem>
                    )}

                    <DropdownItem key="my-profile" as={Link} to="/profile">
                      My profile
                    </DropdownItem>
                    <DropdownItem key="library" as={Link} to="/library">
                      My Library
                    </DropdownItem>
                    {!isAdmin && (
                      <DropdownItem key="rewards" as={Link} to="/rewards">
                        Rewards Hub
                      </DropdownItem>
                    )}
                    <DropdownItem key="logout" color="danger" onClick={logout}>
                      Log Out
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </NavbarItem>
            </>
          ) : (
            <>
              <NavbarItem>
                <Button
                  as={Link}
                  onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)}
                  to="/login"
                  color="primary"
                  variant="flat"
                  radius="md"
                  size="sm"
                >
                  Login
                </Button>
              </NavbarItem>
              <NavbarItem>
                <Button
                  as={Link}
                  onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)}
                  to="/signup"
                  color="danger"
                  variant="solid"
                  radius="md"
                  size="sm"
                >
                  Register
                </Button>
              </NavbarItem>
            </>
          )}
        </NavbarContent>
      </Navbar>

      {/* Mobile Bottom Icon Navigation (hidden on desktop and book reader) */}
      {!isBookReaderPage && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 dark:border-white/10 bg-white/90 dark:bg-black/85 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]"
        >
          <div className="flex items-center justify-around h-16 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const ActiveIcon = item.activeIcon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  aria-label={item.name}
                  className={({ isActive }) =>
                    `relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${
                      isActive
                        ? "text-gold bg-gold/10 scale-105"
                        : "text-gray-500 dark:text-gray-400 hover:text-gold"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <ActiveIcon className="text-2xl" />
                      ) : (
                        <Icon className="text-2xl" />
                      )}
                      {item.isNew && (
                        <span
                          className={`absolute top-2 right-2 h-2 w-2 rounded-full ${
                            item.badgeVariant === "crimson" ? "bg-rose-500" : "bg-cyan-400"
                          }`}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}

export default NavbarSticky;