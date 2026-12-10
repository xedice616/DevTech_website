import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="adm__login">
      <div className="adm__login-card">
        <h1>
          DevTech <span style={{ color: "var(--adm-accent)" }}>Admin</span>
        </h1>
        <p>İdarəetmə panelinə daxil olmaq üçün e-poçt və parolunu daxil et.</p>
        <LoginForm />
      </div>
    </div>
  );
}
