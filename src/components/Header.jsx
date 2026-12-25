import { useEffect, useState } from "react";

function Header() {
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="header">
      <button type="button" className="theme-toggle" onClick={() => setDark((v) => !v)}>
        {dark ? "☀️ Sáng" : "🌙 Tối"}
      </button>
      <div className="logo">✉️</div>
      <h1>Letters Social Mini</h1>
      <p>Bảng tin lớp Ứng dụng Web</p>
      <span className="today">{today}</span>
    </header>
  );
}

export default Header;