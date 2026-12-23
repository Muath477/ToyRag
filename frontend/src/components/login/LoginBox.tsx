import { useEffect } from "react";
import GoogleButton from "./GoogleButton";
import LoginForm from "./LoginForm";
import { useLoginOptions } from "../../hooks/useLoginOptions";

export default function LoginBox() {
  const { google } = useLoginOptions();
  useEffect(() => {
    document.title = "تسجيل الدخول · Toyrag";
  }, []);
  return (
    <div className="login-box">
      <p className="login-brand">
        <img src="/static/brand/toyrag-mark.svg" alt="" width="30" height="30" />
        <span className="wordmark" dir="ltr">toyrag<span className="slash">/</span></span>
      </p>
      <h1 className="login-greeting">ذكاء اصطناعي…<br />يبقى عندك</h1>
      <p className="login-lead">يشتغل على جهازك، وأنت تقرر متى تستخدم موديل من الإنترنت.</p>
      {google && <GoogleButton />}
      {google && <p className="login-or"><span>أو</span></p>}
      <LoginForm />
    </div>
  );
}
