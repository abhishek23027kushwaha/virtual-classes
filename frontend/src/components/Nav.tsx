import React from "react";
import logo from "../assets/logo.jpg";
import { GiHamburgerMenu } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { openLoginModal, openMobileSidebar } from "../redux/userSlice";

function Nav() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { userData } = useAppSelector((state) => state.user);

  return (
    <header className="lg:hidden w-full h-[66px] fixed top-0 left-0 px-4 sm:px-6 flex items-center justify-between bg-[#0a1226]/80 backdrop-blur-md border-b border-white/10 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(openMobileSidebar())}
          aria-label="Open menu"
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-white cursor-pointer transition"
        >
          <GiHamburgerMenu className="w-5 h-5 fill-white" />
        </button>
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img
            src={logo}
            className="w-9 h-9 rounded-lg border border-white/20 object-cover"
            alt="Virtual Classes"
          />
          <span className="font-semibold tracking-tight text-white text-sm sm:text-base">
            Virtual <span className="text-[#88a4ff]">Classes</span>
          </span>
        </div>
      </div>

      {!userData ? (
        <button
          type="button"
          className="px-4 py-1.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 text-sm font-semibold transition cursor-pointer"
          onClick={() => dispatch(openLoginModal())}
        >
          Login
        </button>
      ) : (
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="w-9 h-9 rounded-full text-white flex items-center justify-center text-sm font-semibold border border-[#88a4ff]/60 bg-[#141f3a] overflow-hidden cursor-pointer"
        >
          {userData.photoUrl ? (
            <img
              src={userData.photoUrl}
              className="w-full h-full object-cover"
              alt={userData.name}
            />
          ) : (
            userData.name.slice(0, 1).toUpperCase()
          )}
        </button>
      )}
    </header>
  );
}

export default Nav;
