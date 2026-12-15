import { useState, type FormEvent } from "react";
import { sendLogin } from "../api/auth";
import { GOOGLE_ERRORS, GOOGLE_FALLBACK, type LoginMode } from "../words/loginWords";

function googleProblem() {
  const code = new URLSearchParams(window.location.search).get("error");
  return code ? GOOGLE_ERRORS[code] || GOOGLE_FALLBACK : "";
}

function readFields(form: HTMLFormElement) {
  const data = new FormData(form);
  return { name: String(data.get("name") || ""), email: String(data.get("email")), password: String(data.get("password")) };
}

export function useLoginForm() {
  const [mode, setMode] = useState<LoginMode>("login");
  const [problem, setProblem] = useState(googleProblem);
  const [sending, setSending] = useState(false);
  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setProblem("");
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    const answer = await sendLogin(mode, readFields(event.currentTarget));
    setSending(false);
    setProblem(answer);
    if (!answer) window.location.assign("/");
  };
  return { mode, problem, sending, switchMode, submit };
}
