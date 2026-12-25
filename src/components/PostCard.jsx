import { useState } from "react";

function PostCard({ post, onLike, onDelete, onComment, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState("");
  const comments = post.comments || [];
  const [draft, setDraft] = useState(null); // null = không ở chế độ sửa

  function saveEdit() {
    if (!draft.trim()) return;
    onEdit(post.id, draft.trim());
    setDraft(null);
  }
  const isLongPost = post.content.length > 120;
  const initial = post.author.trim().split(" ").pop().charAt(0).toUpperCase();

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onComment(post.id, text.trim());
    setText("");
  }

  return (
    <article className="post-card">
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
        {expanded || !isLongPost ? post.content : post.content.slice(0, 120) + "..."}
        {isLongPost && (
          <button type="button" className="link" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Thu gọn" : "Xem thêm"}
          </button>
        )}
      </p>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={post.liked ? "like liked" : "like"}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>

        <button type="button" className="secondary" onClick={() => setShowComments((v) => !v)}>
          💬 Bình luận ({comments.length})
        </button>

        {post.mine && (
          <button type="button" className="secondary" onClick={() => setDraft(post.content)}>
            ✏️ Sửa
          </button>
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
        <div className="comments">
          {comments.length === 0 && <p>Chưa có bình luận nào.</p>}
          {comments.map((comment) => (
            <p key={comment.id} className="comment">{comment.text}</p>
          ))}
          <form onSubmit={handleSubmit}>
            <input
              aria-label="Nội dung bình luận"
              placeholder="Viết bình luận..."
              maxLength={200}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" disabled={!text.trim()}>Gửi</button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
