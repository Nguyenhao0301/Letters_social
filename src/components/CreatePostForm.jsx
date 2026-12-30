import { useEffect, useRef, useState } from "react";

const MAX_CONTENT_LENGTH = 250;

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")     // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ")    // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim();                     // Xóa khoảng trắng dư ở đầu và cuối
}

const DRAFT_KEY = "letters-social-draft";

// Thu nhỏ ảnh để lưu vừa localStorage
async function resizeImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}

function CreatePostForm({ onAddPost, sending, location }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [content, setContent] = useState(() => localStorage.getItem(DRAFT_KEY) || "");
  const [attach, setAttach] = useState(false);
  const [image, setImage] = useState("");
  const fileRef = useRef(null);

  async function handleImage(e) {
    const file = e.target.files[0];
    try {
      setImage(file ? await resizeImage(file) : "");
      setErrors((prev) => ({ ...prev, image: "" }));
    } catch {
      setImage("");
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
      image,
    });
    if (!ok) return; // gửi lỗi thì giữ nguyên nội dung

    // Bước 4: Đặt lại form về trạng thái ban đầu
    setAuthor("");
    setTopic("Học tập");
    setAttach(false);
    setImage("");
    if (fileRef.current) fileRef.current.value = "";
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
          <label htmlFor="image">Ảnh đính kèm (không bắt buộc)</label>
          <input id="image" type="file" accept="image/*" ref={fileRef} onChange={handleImage} />
          {image && <img className="post-image" src={image} alt="Xem trước" />}
          {errors.image && <small className="error-text">{errors.image}</small>}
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