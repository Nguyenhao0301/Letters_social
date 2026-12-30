import "./Sidebars.css";

const NAV = [
  ["feed", "🏠", "Bảng tin"],
  ["explore", "🧭", "Khám phá"],
  ["saved", "🔖", "Đã lưu"],
  ["profile", "👤", "Cá nhân"],
  ["notifications", "🔔", "Thông báo"],
  ["settings", "⚙️", "Cài đặt"],
];

export function LeftNav({ active, badges, onSelect }) {
  return (
    <nav className="side left-nav" aria-label="Điều hướng chính">
      {NAV.map(([id, icon, label]) => (
        <button type="button" key={id} className={active === id ? "active" : ""} onClick={() => onSelect(id)}>
          <span aria-hidden="true">{icon}</span> {label}
          {badges[id] > 0 && <b className="badge">{badges[id]}</b>}
        </button>
      ))}
    </nav>
  );
}

export function RightPanel({ posts, topic, onTopic, onAuthor, onExplore, onReset }) {
  const top = [...posts].sort((a, b) => b.likes - a.likes).slice(0, 3);
  const topics = ["Tất cả", "Học tập", "Công nghệ", "Chia sẻ", "Hỏi đáp", "Sự kiện"];
  const tags = [...new Set(posts.flatMap((p) => p.content.match(/#[\p{L}\p{N}_]+/gu) || []))].slice(0, 6);

  return (
    <aside className="side right-panel">
      <section className="side-card">
        <h2>🔥 Nổi bật</h2>
        {top.map((post) => (
          <button type="button" className="hot" key={post.id} onClick={() => onAuthor(post.author)}>
            <span className="avatar">{post.author.split(" ").slice(-2).map((w) => w[0]).join("")}</span>
            <span>
              <strong>{post.author}</strong>
              <small>{post.likes} lượt thích · {post.topic}</small>
            </span>
          </button>
        ))}
        <button type="button" className="more-link" onClick={onExplore}>Khám phá thêm →</button>
      </section>

      <section className="side-card">
        <h2>Chủ đề lớp học</h2>
        <div className="chips">
          {topics.map((t) => (
            <button type="button" key={t} className={topic === t ? "active" : ""} onClick={() => onTopic(t)}>{t}</button>
          ))}
          {tags.map((tag) => (
            <button type="button" key={tag} onClick={() => onAuthor(tag)}>{tag}</button>
          ))}
        </div>
        <button type="button" className="reset" onClick={onReset}>Khôi phục dữ liệu mẫu</button>
      </section>
    </aside>
  );
}
