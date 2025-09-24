import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Users,
  Upload,
  Building2,
  Image as ImageIcon,
  Info,
  LogOut,
  UserCog,
  BarChart,
  FilePlus,
  ChevronDown,
  ChevronUp,
  FolderOpen,
} from "lucide-react";

const Sidebar = ({ isOpen, toggleSidebar, isCollapsed, setIsCollapsed }) => {
  const [isBrandsOpen, setIsBrandsOpen] = useState(false);
  const [isLeadershipOpen, setIsLeadershipOpen] = useState(false);
  const [isBannersOpen, setIsBannersOpen] = useState(false);
  const [isCoorporate, setIsCoorporate] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/gallery", label: "Gallery", icon: <ImageIcon size={20} /> },
    { to: "/videos", label: "Video", icon: <ImageIcon size={20} /> },
    
    { to: "/logo-upload", label: "Logo Upload", icon: <FilePlus size={20} /> },
    { to: "/spice-footer", label: "Spice Footer", icon: <Users size={18} /> },
    // {
    //   to: "/business-data",
    //   label: "Business Data",
    //   icon: <BarChart size={20} />,
    // },
    // {
    //   to: "/sustain-banners",
    //   label: "Banners Details",
    //   icon: <Info size={20} />,
    // },
  ];

  const brandSubLinks = [
    {
      to: "/brand-wise-uploads",
      label: "Brand-Banners",
      icon: <BarChart size={18} />,
    },
    { to: "/brand-About", label: "Brand About", icon: <Info size={18} /> },
    {
      to: "/brand-wise-consumer",
      label: "Consumer EveryDay",
      icon: <Users size={18} />,
    },
    { to: "/brand-Routes", label: "Brand Routes", icon: <Users size={18} /> },
    {
      to: "/brand-footer-images",
      label: "Brand Footer",
      icon: <Users size={18} />,
    },
  ];

  const leadershipSubLinks = [
    {
      to: "/team-Leaders",
      label: "Our Visionary Leadership",
      icon: <Users size={18} />,
    },
    // {
    //   to: "/heading-Lead",
    //   label: "Board of Directors",
    //   icon: <UserCog size={18} />,
    // },
  ];

  const bannersSubLinks = [
    {
      to: "/brand-upload",
      label: "Home Banners Upload",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/about-banners",
      label: "About Banners Upload",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/contact-banners",
      label: "Contact Banners Upload",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/investor-banners",
      label: "Investor Banners Upload",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/franchise-banners",
      label: "Franchise Banners Upload",
      icon: <FilePlus size={18} />,
    },
  ];

  const coorporateSubLinks = [
    {
      to: "/coorporate-address",
      label: "Corporate Address",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/annual-report",
      label: "Annual Report",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/financial-result",
      label: "Financial Report",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/shareholder-result",
      label: "Shareholder Report",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/corporate-governance",
      label: "Corporate Governance",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/corporate-policies",
      label: "Policies",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/corporate-disclousure",
      label: "Disclousure",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/news-events",
      label: "News & Events",
      icon: <FilePlus size={18} />,
    },
    { to: "/mics-files", label: "Misc Files", icon: <FilePlus size={18} /> },
    {
      to: "/open-offer",
      label: "Open Offer 2024",
      icon: <FilePlus size={18} />,
    },
    {
      to: "/live-stock-info",
      label: "Live Stock Info",
      icon: <FilePlus size={18} />,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isAdmin");
    window.location.href = "/login";
  };

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-blue-700 text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
      >
        ☰
      </button>

      <aside
        className={`fixed top-0 left-0 h-full bg-[#223972] text-white z-40 transition-transform duration-300 ease-in-out 
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 
        ${isCollapsed ? "w-20" : "w-64"} flex flex-col`}
        style={{ minHeight: "100vh" }}
      >
        <div className="sticky top-0 bg-[#223972] p-4 border-b border-blue-500 flex justify-between items-center">
          {!isCollapsed && (
            <h1 className="text-lg font-extrabold bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 text-transparent bg-clip-text">
              Spice Lounge
            </h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-white focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
          >
            {isCollapsed ? "➡️" : "⬅️"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 mt-4 space-y-2">
          <Link
            to="/dashboard"
            className={`flex items-center gap-3 px-2 py-2 rounded-md hover:bg-blue-600 ${
              location.pathname === "/dashboard" ? "bg-blue-700" : ""
            }`}
            onClick={() => {
              if (isOpen) toggleSidebar();
            }}
          >
            <Upload size={20} />
            {!isCollapsed && <span>Dashboard</span>}
          </Link>

          {/* Leadership Dropdown */}
          <DropdownSection
            title="Leadership"
            icon={<Users size={20} />}
            isOpen={isLeadershipOpen}
            setIsOpen={setIsLeadershipOpen}
            links={leadershipSubLinks}
            isCollapsed={isCollapsed}
            currentPath={location.pathname}
            isOpenMobile={isOpen}
            toggleSidebar={toggleSidebar}
          />

          {/* Banners Dropdown */}
          <DropdownSection
            title="Banners"
            icon={<FilePlus size={20} />}
            isOpen={isBannersOpen}
            setIsOpen={setIsBannersOpen}
            links={bannersSubLinks}
            isCollapsed={isCollapsed}
            currentPath={location.pathname}
            isOpenMobile={isOpen}
            toggleSidebar={toggleSidebar}
          />

          {/* Static Links */}
          {navLinks.map(({ to, label, icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-2 py-2 rounded-md hover:bg-blue-600 ${
                location.pathname === to ? "bg-blue-700" : ""
              }`}
              onClick={() => {
                if (isOpen) toggleSidebar();
              }}
            >
              {icon}
              {!isCollapsed && <span>{label}</span>}
            </Link>
          ))}

          {/* Brands Dropdown */}
          <div>
            <button
              onClick={() => setIsBrandsOpen(!isBrandsOpen)}
              aria-expanded={isBrandsOpen}
              aria-controls="brands-submenu"
              className={`w-full flex justify-between items-center py-2 px-2 rounded-md hover:bg-blue-600 ${
                location.pathname.startsWith("/brand") ||
                location.pathname === "/allbrands"
                  ? "bg-blue-700"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <Building2 size={20} />
                {!isCollapsed && <span>All Brands</span>}
              </div>
              {!isCollapsed &&
                (isBrandsOpen ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                ))}
            </button>

            {isBrandsOpen && !isCollapsed && (
              <div
                id="brands-submenu"
                className="ml-5 mt-2 flex flex-col space-y-1"
              >
                <Link
                  to="/allbrands"
                  className={`flex items-center gap-2 py-2 px-2 rounded-md text-sm hover:bg-blue-600 ${
                    location.pathname === "/allbrands" ? "bg-blue-700" : ""
                  }`}
                  onClick={() => {
                    if (isOpen) toggleSidebar();
                  }}
                >
                  <FolderOpen size={18} />
                  <span>Brand</span>
                </Link>
                {brandSubLinks.map(({ to, label, icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-2 py-2 px-2 rounded-md text-sm hover:bg-blue-600 ${
                      location.pathname === to ? "bg-blue-700" : ""
                    }`}
                    onClick={() => {
                      if (isOpen) toggleSidebar();
                    }}
                  >
                    {icon}
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Corporate Dropdown */}
          <DropdownSection
            title="Corporate"
            icon={<Building2 size={20} />}
            isOpen={isCoorporate}
            setIsOpen={setIsCoorporate}
            links={coorporateSubLinks}
            isCollapsed={isCollapsed}
            currentPath={location.pathname}
            isOpenMobile={isOpen}
            toggleSidebar={toggleSidebar}
          />
        </div>

        <div className="mt-auto p-4 border-t border-blue-500">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-red-500 hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-400 rounded"
          >
            <LogOut size={20} className="cursor-pointer" />
            {!isCollapsed && <span className="cursor-pointer" >Logout</span>}
          </button>
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-30 lg:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      <style>
        {`
          .custom-scrollbar::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(59,130,246,0.5); border-radius: 4px; }
          .custom-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(59,130,246,0.5) transparent; }
        `}
      </style>
    </>
  );
};

const DropdownSection = ({
  title,
  icon,
  isOpen,
  setIsOpen,
  links,
  isCollapsed,
  currentPath,
  isOpenMobile,
  toggleSidebar,
}) => (
  <div>
    <button
      onClick={() => setIsOpen(!isOpen)}
      aria-expanded={isOpen}
      className={`w-full flex justify-between items-center py-2 px-2 rounded-md hover:bg-blue-600 ${
        links.some((l) => currentPath.startsWith(l.to)) ? "bg-blue-700" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        {!isCollapsed && <span>{title}</span>}
      </div>
      {!isCollapsed &&
        (isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />)}
    </button>

    {isOpen && !isCollapsed && (
      <div className="ml-5 mt-2 flex flex-col space-y-1">
        {links.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-2 py-2 px-2 rounded-md text-sm hover:bg-blue-600 ${
              currentPath === to ? "bg-blue-700" : ""
            }`}
            onClick={() => {
              if (isOpenMobile) toggleSidebar();
            }}
          >
            {icon}
            <span>{label}</span>
          </Link>
        ))}
      </div>
    )}
  </div>
);

export default Sidebar;
