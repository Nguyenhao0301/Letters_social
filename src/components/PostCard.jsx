import { useState } from "react";
import Comments from "./Comments";
import Poll from "./Poll";
import CodeBlock from "./CodeBlock";

const REACTIONS = { "👍": "Thích", "❤️": "Yêu thích", "😂": "Haha", "😮": "Wow", "😢": "Buồn" };

function PostCard({ post, onLike, onDelete, onComment, onEdit, onSave, folders, onUpdate, onVote, onReact, onTag }) {
  const [picking, setPicking] = useState(false);
  const images = post.images || (post.image ? [post.image] : []);
  const [copied, setCopied] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const comments = post.comments || [];
  const [draft, setDraft] = useState(null); // null = không ở chế độ sửa

  function saveEdit() {
    if (!draft.trim()) return;
    onEdit(post.id, draft.trim());
    setDraft(null);
  }
  const isLongPost = post.content.length > 120;
  const initial = post.author.trim().split(" ").pop().charAt(0).toUpperCase();

  async function copyPost() {
    try {
      await navigator.clipboard.writeText(`${post.author}: ${post.content}`);
      setCopied("✅ Đã chép");
    } catch {
      setCopied("Không chép được");
    }
    setTimeout(() => setCopied(""), 2000);
  }

  return (
    <article className={`post-card ${post.paper ? `paper-${post.paper}` : ""}`}>
      {post.pinned && <span className="pinned">📌 Đã ghim</span>}
      {post.solved && post.topic === "Hỏi đáp" && <span className="solved">✅ Đã giải đáp</span>}
      <div className="post-meta">
        <div className="author">
          <span className="avatar">{initial}</span>
          <strong>{post.author}</strong>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
        <span>{post.time}</span>
      </div>

      {draft !== null ? (
        <div className="edit-box">
          <textarea aria-label="Sửa nội dung" rows={3} maxLength={250} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button type="button" onClick={saveEdit} disabled={!draft.trim()}>Lưu</button>
          <button type="button" className="secondary" onClick={() => setDraft(null)}>Hủy</button>
        </div>
      ) : (
      <p>
        {(expanded || !isLongPost ? post.content : post.content.slice(0, 120) + "...")
          .split(/(#[\p{L}\p{N}_]+)/u)
          .map((part, i) =>
            i % 2 ? <button type="button" className="link" key={i} onClick={() => onTag(part)}>{part}</button> : part
          )}
        {isLongPost && (
          <button type="button" className="link" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Thu gọn" : "Xem thêm"}
          </button>
        )}
      </p>
      )}

      {post.code && <CodeBlock code={post.code} />}

      {images.length > 0 && (
        <div className="images">
          {images.map((src, i) => <img key={i} src={src} alt={`Ảnh ${i + 1} của ${post.author}`} />)}
        </div>
      )}

      {post.poll && <Poll poll={post.poll} onVote={(i) => onVote(post, i)} />}

      {post.location && (
        <a
          className="place"
          href={`https://www.google.com/maps?q=${post.location.lat},${post.location.lng}`}
          target="_blank"
          rel="noreferrer"
        >
          📍 Xem vị trí đính kèm
        </a>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={post.liked ? "like liked" : "like"}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? `${post.reaction || "❤️"} ${REACTIONS[post.reaction || "❤️"]}` : "♡ Thích"} ({post.likes})
        </button>
        <button type="button" className="secondary" aria-label="Chọn cảm xúc" aria-expanded={picking} onClick={() => setPicking((v) => !v)}>
          🙂
        </button>
        {picking && (
          <span className="reactions">
            {Object.entries(REACTIONS).map(([icon, name]) => (
              <button type="button" className="secondary" key={icon} title={name} aria-label={name}
                onClick={() => { onReact(post.id, icon); setPicking(false); }}>
                {icon}
              </button>
            ))}
          </span>
        )}

        <button type="button" className="secondary" onClick={() => setShowComments((v) => !v)}>
          💬 Bình luận ({comments.length})
        </button>

        <button type="button" className="secondary" aria-pressed={!!post.saved} onClick={() => onSave(post.id)}>
          {post.saved ? "🔖 Đã lưu" : "Lưu bài"}
        </button>

        {post.saved && (
          <select aria-label="Thư mục lưu" value={post.folder || ""} onChange={(e) => onUpdate(post.id, { folder: e.target.value })}>
            <option value="">Chưa phân loại</option>
            {folders.map((f) => <option key={f}>{f}</option>)}
          </select>
        )}

        <button type="button" className="secondary" onClick={() => onUpdate(post.id, { pinned: !post.pinned })}>
          {post.pinned ? "Bỏ ghim" : "📌 Ghim"}
        </button>

        {post.mine && post.topic === "Hỏi đáp" && (
          <button type="button" className="secondary" onClick={() => onUpdate(post.id, { solved: !post.solved })}>
            {post.solved ? "Mở lại câu hỏi" : "✅ Đã giải đáp"}
          </button>
        )}

        <button type="button" className="secondary" onClick={copyPost}>
          {copied || "Sao chép"}
        </button>

        {post.mine && (
          <button type="button" className="secondary" onClick={() => setDraft(post.content)}>
            ✏️ Sửa
          </button>
        )}

        {!post.mine && (
          <>
            <button type="button" className="secondary" onClick={() => onUpdate(post.id, { hidden: true })}>Ẩn</button>
            <select aria-label="Báo cáo bài viết" value="" onChange={(e) => onUpdate(post.id, { hidden: true, report: e.target.value })}>
              <option value="" disabled>🚩 Báo cáo</option>
              <option>Spam</option>
              <option>Nội dung không phù hợp</option>
              <option>Quấy rối</option>
            </select>
          </>
        )}

        {confirming ? (
          <span>
            <button type="button" className="danger" onClick={() => onDelete(post.id)}>
              Xác nhận xóa
            </button>
            <button type="button" className="secondary" onClick={() => setConfirming(false)}>
              Hủy
            </button>
          </span>
        ) : (
          <button type="button" className="secondary" onClick={() => setConfirming(true)}>
            Xóa
          </button>
        )}
      </div>

      {showComments && (
        <Comments
          comments={comments}
          onAdd={(text) => onComment(post.id, text)}
          onUpdate={(next) => onUpdate(post.id, { comments: next })}
        />
      )}
    </article>
  );
}

export default PostCard;
