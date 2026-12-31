import { useEffect, useState } from "react";
import logo from "../assets/images/letters_logo.webp";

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
      <div className="header-inner">
        <div className="logo"><img src={logo} alt="Logo" /></div>
        <div className="brand">
          <h1>Letters Social Mini</h1>
          <p>Bảng tin lớp Ứng dụng Web · {today}</p>
        </div>
        <div className="me">
          <span className="me-avatar">H</span>
          <span>Nguyễn Phạm Phúc Hảo</span>
        </div>
        <button type="button" className="theme-toggle" onClick={() => setDark((v) => !v)}>
          {dark ? "☀️ Sáng" : "🌙 Tối"}
        </button>
      </div>
    </header>
  );
}

export default Header;