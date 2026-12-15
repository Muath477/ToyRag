import { Route, Routes } from "react-router";
import LoginPage from "./pages/LoginPage";
import PluginsPage from "./pages/PluginsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/plugins" element={<PluginsPage />} />
    </Routes>
  );
}
