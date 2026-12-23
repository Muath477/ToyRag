import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Composer } from "./useComposer";

export function useSkillStart(composer: Composer) {
  const location = useLocation();
  const navigate = useNavigate();
  const command = new URLSearchParams(location.search).get("use") || "";
  useEffect(() => {
    if (!command.startsWith("/")) return;
    composer.setSkill(command.slice(1));
    navigate("/", { replace: true });
    document.getElementById("message-input")?.focus();
  }, [command]);
}
