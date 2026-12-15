import { useEffect, type RefObject } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Composer } from "./useComposer";

export function useChatStart(composer: Composer, input: RefObject<HTMLTextAreaElement | null>) {
  const location = useLocation();
  const navigate = useNavigate();
  const command = new URLSearchParams(location.search).get("use") || "";
  useEffect(() => {
    if (!command.startsWith("@") && !command.startsWith("#")) return;
    if (command.startsWith("@")) composer.addAgent(command.slice(1));
    else composer.setText(`${command} `);
    navigate("/", { replace: true });
    input.current?.focus();
  }, [command]);
}
