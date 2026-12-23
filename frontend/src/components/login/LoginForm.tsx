import { useLoginForm } from "../../hooks/useLoginForm";
import { MODE_WORDS } from "../../words/loginWords";
import LoginFields from "./LoginFields";

export default function LoginForm() {
  const { mode, problem, sending, switchMode, submit } = useLoginForm();
  const words = MODE_WORDS[mode];
  return (
    <>
      <form className="login-form" onSubmit={submit}>
        <LoginFields mode={mode} />
        <p className="login-error" role="alert">{problem}</p>
        <button className="login-submit" type="submit" disabled={sending}>{sending ? words.sending : words.submit}</button>
      </form>
      <p className="login-switch">
        <span>{words.question}</span>{" "}
        <button type="button" onClick={switchMode} disabled={sending}>{words.other}</button>
      </p>
    </>
  );
}
