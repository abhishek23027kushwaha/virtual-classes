import React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Home from "./Home";
import LoginModal from "../components/LoginModal";
import { useAppSelector } from "../redux/hooks";

function Login() {
  const navigate = useNavigate();
  const { userData } = useAppSelector((state) => state.user);

  if (userData) {
    return <Navigate to="/" />;
  }

  return (
    <>
      <Home />
      <LoginModal isOpen={true} onClose={() => navigate("/")} />
    </>
  );
}

export default Login;
