import { useRef, useState } from "react";
import { FaGithub } from "react-icons/fa";

function Footer({ children }) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-col">
          <h3>Gửi một lá thư góp ý</h3>
          <p>Bạn muốn lớp mình có thêm điều gì?</p>
          <form onSubmit={handleFeedbackSubmit}>
            <input ref={feedbackRef} type="text" aria-label="Nội dung góp ý" placeholder="Góp ý nhanh cho lớp học..." />
            <button type="submit">Gửi góp ý</button>
          </form>
          {notice && <p role="status">{notice}</p>}
        </div>
        <div className="footer-col">{children}</div>
      </div>

      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} | Letters Social Mini · Nguyễn Phạm Phúc Hảo</small>
        <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          ↑ Lên đầu trang
        </button>
        <a
          className="github-link"
          href="https://github.com/nguyenhao0301/Letters_social"
          target="_blank"
          rel="noreferrer"
        >
          <FaGithub size={20} aria-hidden="true" /> Dự án của Tôi
        </a>
        
      </div>
    </footer>
  );
}

export default Footer;
