import type { LoginMode } from "../../words/loginWords";
import PasswordField from "./PasswordField";

export default function LoginFields({ mode }: { mode: LoginMode }) {
  const isNew = mode === "register";
  return (
    <>
      {isNew && (
        <div className="login-field">
          <label htmlFor="login-name">الاسم (اختياري)</label>
          <input id="login-name" name="name" dir="auto" autoComplete="name" maxLength={80} />
        </div>
      )}
      <div className="login-field">
        <label htmlFor="login-email">البريد الإلكتروني</label>
        <input id="login-email" name="email" type="email" dir="ltr" autoComplete="username" autoCapitalize="none"
          spellCheck={false} maxLength={200} required />
      </div>
      <PasswordField isNew={isNew} />
    </>
  );
}
