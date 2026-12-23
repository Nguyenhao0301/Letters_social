import { useState } from "react";

function PostCard({ post, onLike }) {
  console.log("Render PostCard:", post.id);

  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;

  return (
    <article className="post-card">
      <div className="post-meta">
        <div>
          <strong>{post.author}</strong>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
        <span>{post.time}</span>
      </div>

      <p>
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + "..."}
      </p>

      {isLongPost && (
        <button type="button" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <button type="button" onClick={() => onLike(post.id)}>
        {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
      </button>
    </article>
  );
}

export default PostCard;
