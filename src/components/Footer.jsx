import { useRef, useState } from "react";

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
      <h3>Nguyễn Phạm Phúc Hảo</h3>
      <h3>Gửi một lá thư góp ý</h3>
      <p>Bạn muốn lớp mình có thêm điều gì?</p>

      <form onSubmit={handleFeedbackSubmit}>
        <input
          ref={feedbackRef}
          type="text"
          aria-label="Nội dung góp ý"
          placeholder="Góp ý nhanh cho lớp học..."
        />
        <button type="submit">Gửi góp ý</button>
      </form>
      {notice && <p role="status">{notice}</p>}
      { children }

      <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        ↑ Lên đầu trang
      </button>
      <small>© {new Date().getFullYear()} | Letters Social Mini</small>
    </footer>
  );
}

export default Footer;
