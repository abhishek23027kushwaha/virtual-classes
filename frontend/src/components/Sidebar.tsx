import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Bell,
  BookOpen,
  ChevronDown,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Palette,
  PanelLeft,
  PanelLeftOpen,
  Settings,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { serverUrl } from "../App";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import {
  closeMobileSidebar,
  openLoginModal,
  setUserData,
  toggleSidebarCollapsed,
} from "../redux/userSlice";
import type { ApiErrorResponse } from "../types";

const Sidebar: React.FC = () => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { userData, isSidebarCollapsed: collapsed, isMobileSidebarOpen } =
    useAppSelector((state) => state.user);
  const { courseData } = useAppSelector((state) => state.course);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--vc-sidebar-w",
      collapsed ? "78px" : "240px"
    );
  }, [collapsed]);

  const handleLogout = async () => {
    try {
      await axios.get(serverUrl + "/api/auth/logout", {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      setUserMenuOpen(false);
      dispatch(closeMobileSidebar());
      toast.success("LogOut Successfully");
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message || "Logout failed");
      }
    }
  };

  const handleNavigate = (path: string, requiresAuth = false) => {
    setUserMenuOpen(false);
    dispatch(closeMobileSidebar());
    if (requiresAuth && !userData) {
      dispatch(openLoginModal());
      return;
    }
    navigate(path);
  };

  const navItems = [
    {
      label: "Home",
      path: "/",
      icon: Home,
      iconColor: "text-[#60a5fa]",
      requiresAuth: false,
      badge: undefined as number | undefined,
    },
    {
      label: "Courses",
      path: "/allcourses",
      icon: BookOpen,
      iconColor: "text-[#f472b6]",
      requiresAuth: true,
      badge: undefined as number | undefined,
    },
    {
      label: "My Courses",
      path: "/enrolledcourses",
      icon: GraduationCap,
      iconColor: "text-[#4ade80]",
      requiresAuth: true,
      badge:
        userData?.enrolledCourses && userData.enrolledCourses.length > 0
          ? userData.enrolledCourses.length
          : undefined,
    },
    {
      label: "AI Search",
      path: "/searchwithai",
      icon: Sparkles,
      iconColor: "text-[#2dd4bf]",
      requiresAuth: true,
      badge: undefined as number | undefined,
    },
    ...(userData?.role === "educator"
      ? [
          {
            label: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard,
            iconColor: "text-amber-400",
            requiresAuth: true,
            badge: undefined as number | undefined,
          },
        ]
      : []),
  ];

  const emailHandle = userData?.email
    ? `@${userData.email.split("@")[0]}`
    : "Sign in to sync";

  const renderContent = (isMobileDrawer = false) => {
    const isMini = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col h-full w-full bg-[#0b101d] border-r border-white/8 select-none">
        {/* Top Brand + Collapse Button */}
        <div
          className={`flex items-center px-4 pt-5 pb-5 ${
            isMini ? "justify-center" : "justify-between"
          }`}
        >
          {!isMini && (
            <button
              type="button"
              onClick={() => handleNavigate("/")}
              className="flex items-center gap-0.5 text-left cursor-pointer group"
            >
              <span className="text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-[#88a4ff] via-[#60a5fa] to-indigo-400 bg-clip-text text-transparent">
                V
              </span>
              <span className="text-[20px] font-bold tracking-tight text-white group-hover:text-[#9db6ff] transition">
                irtual<span className="text-[#88a4ff]">.</span>
              </span>
            </button>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => dispatch(closeMobileSidebar())}
              aria-label="Close sidebar"
              className="w-8 h-8 rounded-lg bg-[#22304f] hover:bg-[#2c3d63] border border-white/10 flex items-center justify-center text-[#9db6ff] cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => dispatch(toggleSidebarCollapsed())}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-8 h-8 rounded-lg bg-[#22304f] hover:bg-[#2c3d63] border border-white/10 flex items-center justify-center text-[#9db6ff] cursor-pointer transition shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-2.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavigate(item.path, item.requiresAuth)}
                title={isMini ? item.label : undefined}
                className={`w-full rounded-xl flex items-center transition cursor-pointer ${
                  isMini
                    ? "justify-center px-2 py-3"
                    : "justify-between px-3.5 py-3"
                } ${
                  isActive
                    ? "bg-[#22304f] border border-[#88a4ff]/30 text-white shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
                    : "bg-[#151b2a]/90 hover:bg-[#1b2336] border border-white/[0.06] text-slate-300 hover:text-white"
                }`}
              >
                <div
                  className={`flex items-center ${
                    isMini ? "justify-center" : "gap-3"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${item.iconColor}`}
                  />
                  {!isMini && (
                    <span className="text-[14px] font-medium truncate">
                      {item.label}
                    </span>
                  )}
                </div>

                {!isMini && item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500 text-white leading-tight">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile & Quick Dock */}
        <div className="mt-auto p-3 space-y-2.5 relative">
          {userMenuOpen && userData && (
            <div
              className={`absolute bottom-[132px] z-50 rounded-2xl bg-[#131b2e]/98 backdrop-blur-xl border border-white/12 p-2 shadow-[0_18px_40px_rgba(0,0,0,0.6)] space-y-1 ${
                isMini ? "left-3 w-48" : "inset-x-3"
              }`}
            >
              <button
                type="button"
                onClick={() => handleNavigate("/profile", true)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:bg-[#88a4ff]/18 hover:text-white cursor-pointer transition"
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("/editprofile", true)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:bg-[#88a4ff]/18 hover:text-white cursor-pointer transition"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}

          {/* User Profile Card */}
          <button
            type="button"
            onClick={() => {
              if (!userData) {
                dispatch(closeMobileSidebar());
                dispatch(openLoginModal());
              } else {
                setUserMenuOpen((prev) => !prev);
              }
            }}
            className={`w-full rounded-xl bg-[#161d2f] hover:bg-[#1c243a] border border-white/10 transition cursor-pointer flex items-center ${
              isMini ? "justify-center p-2" : "justify-between p-2.5 gap-2.5"
            }`}
          >
            <div
              className={`flex items-center min-w-0 ${
                isMini ? "justify-center" : "gap-2.5"
              }`}
            >
              {userData?.photoUrl ? (
                <img
                  src={userData.photoUrl}
                  alt={userData.name}
                  className="w-9 h-9 rounded-full object-cover border border-[#88a4ff]/50 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#22304f] border border-[#88a4ff]/40 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {userData?.name ? (
                    userData.name.slice(0, 1).toUpperCase()
                  ) : (
                    <UserIcon className="w-4 h-4 text-[#88a4ff]" />
                  )}
                </div>
              )}

              {!isMini && (
                <div className="min-w-0 text-left">
                  <p className="text-[13px] font-semibold text-white truncate">
                    {userData ? userData.name : "Login to Account"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {emailHandle}
                  </p>
                </div>
              )}
            </div>

            {!isMini && (
              <ChevronDown
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                  userMenuOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {/* 3-Button Utility Row */}
          <div
            className={`grid gap-2 ${isMini ? "grid-cols-1" : "grid-cols-3"}`}
          >
            <button
              type="button"
              onClick={() => handleNavigate("/profile", true)}
              title="Profile"
              className="h-11 rounded-xl bg-[#22304f] hover:bg-[#2c3d63] border border-[#88a4ff]/30 flex items-center justify-center text-[#88a4ff] cursor-pointer transition"
            >
              <Palette className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("/allcourses", true)}
              title="Available Courses"
              className="relative h-11 rounded-xl bg-[#161d2f] hover:bg-[#1c243a] border border-white/8 flex items-center justify-center text-amber-400 cursor-pointer transition"
            >
              <Bell className="w-[18px] h-[18px]" />
              {courseData.length > 0 && (
                <span className="absolute top-1.5 right-2.5 px-1.5 rounded-full text-[9px] font-bold bg-rose-500 text-white leading-tight">
                  {courseData.length > 9 ? "9+" : courseData.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                handleNavigate(
                  userData?.role === "educator" ? "/dashboard" : "/editprofile",
                  true
                )
              }
              title={
                userData?.role === "educator"
                  ? "Educator Dashboard"
                  : "Account Settings"
              }
              className="h-11 rounded-xl bg-[#161d2f] hover:bg-[#1c243a] border border-white/8 flex items-center justify-center text-[#a855f7] cursor-pointer transition"
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 transition-all duration-200 ${
          collapsed ? "w-[78px]" : "w-[240px]"
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => dispatch(closeMobileSidebar())}
          />
          <aside className="relative z-10 w-[260px] max-w-[82vw] h-full shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
