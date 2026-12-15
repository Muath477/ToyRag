import { Route, Routes } from "react-router";
import LoginPage from "./pages/LoginPage";
import McpPage from "./pages/McpPage";
import PluginsPage from "./pages/PluginsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/plugins" element={<PluginsPage />} />
      <Route path="/mcp" element={<McpPage />} />
    </Routes>
  );
}
