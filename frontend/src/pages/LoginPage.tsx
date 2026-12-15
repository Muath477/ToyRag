import LoginBox from "../components/login/LoginBox";
import LoginArt from "../components/login/LoginArt";
import "../styles/login.css";
import "../styles/login-form.css";
import "../styles/login-art.css";

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="login-side">
        <LoginBox />
      </section>
      <LoginArt />
    </main>
  );
}
