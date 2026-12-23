import { useState } from "react";

export default function PasswordField({ isNew }: { isNew: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="login-field">
      <label htmlFor="login-password">كلمة المرور</label>
      <div className="password-box">
        <input id="login-password" name="password" type={shown ? "text" : "password"} dir="ltr" required minLength={6}
          autoComplete={isNew ? "new-password" : "current-password"} autoCapitalize="none" spellCheck={false}
          aria-describedby={isNew ? "password-rule" : undefined} />
        <button type="button" aria-label={shown ? "أخفِ كلمة المرور" : "أظهر كلمة المرور"} onClick={() => setShown(!shown)}>
          {shown ? "أخفِ" : "أظهر"}
        </button>
      </div>
      {isNew && <p id="password-rule" className="login-hint">6 حروف أو أكثر.</p>}
    </div>
  );
}
