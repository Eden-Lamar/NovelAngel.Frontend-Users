import {Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuItem, NavbarMenuToggle  } from "@heroui/navbar";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown";
import { Avatar } from "@heroui/avatar";
// import { Input } from "@heroui/input";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "@heroui/button";
import { GiTwoCoins } from "react-icons/gi";
import { useState, useEffect } from "react";
import { CiSearch, CiCloudMoon  } from "react-icons/ci";
import { PiCloudSun } from "react-icons/pi";
import { RiShieldStarLine } from "react-icons/ri";
import { useAuth } from "../context/useAuth";
// import logo from "../assets/logo.png";
import NewBadge from "./NewBadge";


function NavbarSticky() {
  const location = useLocation();
	const [isMenuOpen, setIsMenuOpen] = useState(false);

  // GET THE ENV VARIABLE
  const adminAppUrl = import.meta.env.VITE_ADMIN_APP_URL
  
  // 🔥 Initialize theme from localStorage or system preference
  const getInitialTheme = () => {
    const stored = localStorage.getItem("theme");
    if (stored) return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    // Apply the current theme to the document
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);

    // Persist choice
    localStorage.setItem("theme", theme);
  }, [theme]);


  // Check if current route is the book reader page
  const isBookReaderPage = location.pathname.includes("/book/") && location.pathname.includes("/chapter");

  
  const { auth, logout, isAuthenticated } = useAuth(); // get user + logout + auth state

  const user = auth?.user;
  const isAdmin = user?.role === 'admin'; // Check for admin role
  const coins = user?.coinBalance;
  const bonusCoins = user?.bonusCoinBalance ?? 0;
  const avatar = user?.avatar; 

  console.log("auth", auth)
  console.log("auth", isAuthenticated)
  console.log("avatar", avatar)


  // Toggle theme between light and dark
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Filter menu items based on admin role
  const baseMenuItems = [
    { name: "Home", path: "/" },
    { name: "Novels", path: "/novels" },
    { name: "Genres", path: "/genres" },
    { name: "Rewards", path: "/rewards", isNew: true, badgeVariant: "brand" },
    { name: "Leaderboard", path: "/leaderboard", isNew: true, badgeVariant: "crimson" },
    { name: "Buy Coins", path: "/buy-coins" },
  ];

  const menuItems = isAdmin
    ? baseMenuItems.filter(item => item.name !== "Buy Coins" && item.name !== "Rewards")
    : baseMenuItems;

  return (
    <Navbar 
      position={isBookReaderPage ? "static" : "sticky"}
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
      classNames={{
        wrapper: "px-4 md:px-8 max-w-full"
      }}
    >
      {/* Mobile Menu Toggle */}
      <NavbarContent className="md:hidden" justify="start">
        <NavbarMenuToggle 
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        />
      </NavbarContent>

      {/* Logo - Centered on mobile, left on desktop */}
      <NavbarContent className="md:hidden " justify="center">
        <NavbarBrand as={Link} to="/" className="group">
          <img
            src= "https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-lady-only-compressed.png"
            alt="Novel Angel Logo"
            className="h-14 w-auto mr-1 group-hover:scale-110"
          />
          {/* <span className="text-2xl font-vibes font-[900] text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500 px-1">
            Novel Angel
          </span> */}
        </NavbarBrand>
      </NavbarContent>

      {/* Desktop Logo */}
      <NavbarContent className="hidden md:flex" justify="start">
        <NavbarBrand as={Link} to="/" className="group">
          <img
            src= "https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-lady-only-compressed.png"
            alt="Novel Angel Logo"
            className="h-18 w-auto mr-1 group-hover:scale-105"
          />
          <img
            src= "https://novel-angel.s3.sa-east-1.amazonaws.com/novel-angel-text-only-compressed.png"
            alt="Novel Angel Logo"
            className="h-10 w-auto mr-1 group-hover:scale-105"
          />
          {/* <span className="px-1 text-3xl font-extrabold font-vibes text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500">
            Novel Angel
          </span> */}
        </NavbarBrand>
      </NavbarContent>

      {/* Desktop Navigation Links */}
      <NavbarContent 
          justify="center"
          className="hidden md:flex gap-4 flex-1">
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

      {/* Mobile - Avatar Only (show only if logged in) */}
      {isAuthenticated && (
      <NavbarContent className="md:hidden" justify="end">
        <NavbarItem>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                // isBordered
                as="button"
                name={user?.username}
                // className="transition-transform"
                // color="primary"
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

              {/* Conditionally show Dual Wallet Coins or Admin Status */}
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
                        <GiTwoCoins className="text-lg text-yellow-500" />
                        {coins.toLocaleString()} Coins
                      </span>
                      <span className="text-xs font-semibold text-cyan-500">
                        +{bonusCoins.toLocaleString()} Bonus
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
              
              {/* Add Admin Dashboard link (for mobile) */}
                {isAdmin && (
                  <DropdownItem key="admin-dashboard" as="a" href={adminAppUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                    Go to Admin App
                  </DropdownItem>
              )}

                <DropdownItem key="my-profile" as={Link} to="/profile">My Profile</DropdownItem>
                <DropdownItem key="library" as={Link} to="/library">My Library</DropdownItem>
                {!isAdmin && (
                  <DropdownItem key="rewards" as={Link} to="/rewards">Rewards Hub</DropdownItem>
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
            <Button as={Link} onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)} to="/login" color="primary" variant="flat" radius="md" size="sm">
              Login
            </Button>
          </NavbarItem>
          <NavbarItem>
            <Button as={Link} onClick={() => sessionStorage.setItem("lastVisited", window.location.pathname)} to="/signup" color="danger" variant="solid" radius="md" size="sm">
              Register
            </Button>
          </NavbarItem>
        </NavbarContent>
      )}

      {/* Desktop - Right Side Icons */}
      <NavbarContent className="hidden md:flex gap-4 items-center" justify="end">
        {/* <Input
          classNames={{
            base: "max-w-full sm:max-w-[10rem] h-10",
            mainWrapper: "h-full",
            input: "text-small",
            inputWrapper:
              "h-full font-normal text-default-500 bg-default-400/20 dark:bg-default-500/20",
          }}
          placeholder="Type to search..."
          size="sm"
          startContent={<CiSearch className="text-2xl"/>}
          type="search"
        /> */}

        <NavbarItem>
          <Button color="primary" variant="light" radius="md" size="sm" isIconOnly onClick={toggleTheme}>
            {theme === "light" ? (
              <CiCloudMoon className="text-2xl" />
            ) : (
              <PiCloudSun className="text-2xl" />
            )}
          </Button>
        </NavbarItem>
      
      {/* Coins + Avatar (only show if logged in) */}
        {isAuthenticated ? (
          <>
          {/* Dual-Wallet Coins or Admin Badge */}
            {isAdmin ? (
              <NavbarItem className="flex items-center gap-1">
                <RiShieldStarLine className="text-lg text-amber-500" />
                <span className="text-sm font-semibold text-amber-500">Admin</span>
              </NavbarItem>
            ) : (
              <NavbarItem className="flex items-center gap-3">
                <Link
                  to="/buy-coins"
                  title="Purchased Coins (Never Expire)"
                  className="flex items-center gap-1 hover:opacity-80 transition-opacity"
                >
                  <GiTwoCoins className="text-lg text-gold" />
                  <span className="text-sm font-semibold">{coins.toLocaleString()}</span>
                </Link>
                <Link
                  to="/rewards"
                  title="Bonus Coins (Expire Monthly)"
                  className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/40 hover:bg-cyan-500/20 transition-colors"
                >
                  <span className="text-xs font-bold text-cyan-500">
                    +{bonusCoins.toLocaleString()} Bonus
                  </span>
                </Link>
              </NavbarItem>
            )}

            <NavbarItem>
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Avatar
                    // isBordered
                    as="button"
                    // className="transition-transform"
                    // color="primary"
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

                  {/* Add Admin Dashboard link (for desktop) */}
                  {isAdmin && (
                    <DropdownItem key="admin-dashboard" as="a" href={adminAppUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                      Go to Admin App
                    </DropdownItem>
                  )}

                  <DropdownItem key="my-profile" as={Link} to="/profile">My profile</DropdownItem>
                  <DropdownItem key="library"  as={Link} to="/library">My Library</DropdownItem>
                  {!isAdmin && (
                    <DropdownItem key="rewards" as={Link} to="/rewards">Rewards Hub</DropdownItem>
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
            {/* Login & Register buttons for guests */}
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

      {/* Mobile Menu */}
      <NavbarMenu className="">
        {menuItems.map((item, index) => (
          <NavbarMenuItem key={`${item.name}-${index}`} className="pt-10 ">
            <NewBadge
              show={item.isNew}
              variant={item.badgeVariant || "brand"}
              position="top-right"
            >
              <NavLink
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `w-full text-lg py-2 ${
                    isActive
                      ? "text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500 font-semibold"
                      : "text-gray-600 dark:text-gray-400"
                  }`
                }
              >
                {item.name}
              </NavLink>
            </NewBadge>
          </NavbarMenuItem>
        ))}
        
        {/* Search in mobile menu */}
        {/* <NavbarMenuItem className="pt-4">
          <Input
            classNames={{
              base: "w-full",
              input: "text-small",
              inputWrapper:
                "h-10 font-normal text-default-500 bg-default-400/20 dark:bg-default-500/20",
            }}
            placeholder="Type to search..."
            size="sm"
            startContent={<CiSearch className="text-2xl"/>}
            type="search"
          />
        </NavbarMenuItem> */}
      </NavbarMenu>
    </Navbar>
  );
}

export default NavbarSticky;