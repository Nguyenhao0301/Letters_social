import { useEffect, useState } from "react";

const MAX_CONTENT_LENGTH = 250;

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")     // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ")    // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim();                     // Xóa khoảng trắng dư ở đầu và cuối
}

import { load, resizeImage } from "../utils/storage";

const DRAFT_KEY = "letters-social-draft";

function CreatePostForm({ onAddPost, sending, location }) {
  const [author, setAuthor] = useState(() => load("letters-social-profile", {}).name || "");
  const [pollText, setPollText] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [content, setContent] = useState(() => localStorage.getItem(DRAFT_KEY) || "");
  const [attach, setAttach] = useState(false);
  const [images, setImages] = useState([]);
  const [code, setCode] = useState("");
  const [paper, setPaper] = useState("");
  
  async function handleImage(e) {
    const files = [...e.target.files];
    e.target.value = "";
    try {
      const added = await Promise.all(files.slice(0, 4 - images.length).map(resizeImage));
      setImages((current) => [...current, ...added].slice(0, 4));
      setErrors((prev) => ({ ...prev, image: images.length + files.length > 4 ? "Chỉ đăng được tối đa 4 ảnh." : "" }));
    } catch {
      setErrors((prev) => ({ ...prev, image: "Không đọc được ảnh này." }));
    }
  }

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, content);
  }, [content]);
  const [errors, setErrors] = useState({});

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên tác giả.";
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
    }

    if (!cleanContent) {
      nextErrors.content = "Nội dung bài viết không được để trống.";
    } else if (cleanContent.length < 5) {
      nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    const choices = pollText.split("\n").map((line) => sanitizeText(line)).filter(Boolean);
    if (pollText.trim() && (choices.length < 2 || choices.length > 4)) {
      validationErrors.poll = "Bình chọn cần từ 2 đến 4 lựa chọn, mỗi dòng một lựa chọn.";
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Bước 3: Truyền dữ liệu hợp lệ lên component cha (App)
    const ok = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      location: attach ? location : null,
      images,
      code: code.trim() ? code : "",
      paper,
      poll: choices.length ? { voted: null, options: choices.map((text) => ({ text, votes: 0 })) } : null,
    });
    if (!ok) return; // gửi lỗi thì giữ nguyên nội dung

    // Bước 4: Đặt lại form về trạng thái ban đầu
    setAuthor("");
    setTopic("Học tập");
    setAttach(false);
    setPollText("");
    setImages([]);
    setCode("");
    setPaper("");
    setContent("");
    setErrors({});
  }

  return (
    <section className="post-form-card">
      <h2>Tạo bài viết mới</h2>
      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="author">Tên tác giả</label>
          <input
            id="author"
            type="text"
            placeholder="Nhập họ tên của bạn..."
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errors.author) setErrors((prev) => ({ ...prev, author: "" }));
            }}
          />
          {errors.author && <small className="error-text">{errors.author}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="topic">Chủ đề</label>
          <select
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option value="Học tập">Học tập</option>
            <option value="Công nghệ">Công nghệ</option>
            <option value="Chia sẻ">Chia sẻ</option>
            <option value="Hỏi đáp">Hỏi đáp</option>
            <option value="Sự kiện">Sự kiện</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) setErrors((prev) => ({ ...prev, content: "" }));
            }}
          />
          {errors.content && <small className="error-text">{errors.content}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="image">Ảnh đính kèm (tối đa 4)</label>
          <input id="image" type="file" accept="image/*" multiple onChange={handleImage} />
          <div className="thumbs">
            {images.map((src, i) => (
              <div key={i}>
                <img src={src} alt={`Xem trước ${i + 1}`} />
                <button type="button" className="link" onClick={() => setImages(images.filter((_, j) => j !== i))}>Bỏ ảnh</button>
              </div>
            ))}
          </div>
          {errors.image && <small className="error-text">{errors.image}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="poll">Bình chọn (không bắt buộc, mỗi dòng một lựa chọn)</label>
          <textarea id="poll" rows="3" value={pollText} onChange={(e) => setPollText(e.target.value)} />
          {errors.poll && <small className="error-text">{errors.poll}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="code">Đoạn mã (không bắt buộc)</label>
          <textarea id="code" rows="4" maxLength={2000} spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} />
        </div>

        <div className="form-group">
          <label htmlFor="paper">Mẫu giấy viết thư</label>
          <select id="paper" value={paper} onChange={(e) => setPaper(e.target.value)}>
            <option value="">Giấy trắng</option>
            <option value="lined">Giấy kẻ dòng</option>
            <option value="kraft">Giấy kraft</option>
            <option value="airmail">Viền thư máy bay</option>
          </select>
        </div>

        {location ? (
          <label>
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
            Đính kèm vị trí đã chọn ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
          </label>
        ) : (
          <small>Muốn gắn vị trí? Hãy chọn trên bản đồ ở cuối trang.</small>
        )}

        <button type="submit" disabled={sending}>{sending ? "Đang gửi..." : "Đăng bài"}</button>
      </form>
    </section>
  );
}

export default CreatePostForm;