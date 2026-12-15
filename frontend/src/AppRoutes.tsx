import { Route, Routes } from "react-router";
import ChatPage from "./pages/ChatPage";
import LoginPage from "./pages/LoginPage";
import KnowledgePage from "./pages/KnowledgePage";
import SettingsPage from "./pages/SettingsPage";
import WorkflowsPage from "./pages/WorkflowsPage";
import AgentsPage from "./pages/AgentsPage";
import McpPage from "./pages/McpPage";
import PluginsPage from "./pages/PluginsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ChatPage />} />
      <Route path="/c/:chatId" element={<ChatPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/plugins" element={<PluginsPage />} />
      <Route path="/mcp" element={<McpPage />} />
      <Route path="/agents" element={<AgentsPage />} />
      <Route path="/workflows" element={<WorkflowsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/knowledge" element={<KnowledgePage />} />
    </Routes>
  );
}
