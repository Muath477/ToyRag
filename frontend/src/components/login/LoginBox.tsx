import { useEffect } from "react";
import GoogleButton from "./GoogleButton";
import LoginForm from "./LoginForm";

export default function LoginBox() {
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
      <p className="login-lead">بلا إنترنت، بلا سحابة، بلا تنازل عن خصوصيتك.</p>
      <GoogleButton />
      <p className="login-or"><span>أو</span></p>
      <LoginForm />
    </div>
  );
}
