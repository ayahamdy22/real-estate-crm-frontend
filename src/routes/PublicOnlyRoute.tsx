import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/store";

export default function PublicOnlyRoute() {
  const { token, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && localStorage.getItem("token")) {
        window.location.replace("/");
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  if (token && user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
