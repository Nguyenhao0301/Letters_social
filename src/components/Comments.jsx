import { useState } from "react";

function InlineForm({ label, initial = "", onSubmit }) {
  const [text, setText] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit(text.trim());
        setText("");
      }}
    >
      <input aria-label={label} placeholder={label} maxLength={200} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" disabled={!text.trim()}>Gửi</button>
    </form>
  );
}

function Comment({ item, onChange, onRemove, onReply }) {
  const [mode, setMode] = useState("");
  return (
    <div className="cmt">
      {mode === "edit" ? (
        <InlineForm label="Sửa bình luận" initial={item.text} onSubmit={(text) => { onChange({ ...item, text }); setMode(""); }} />
      ) : (
        <p className="comment">{item.text}</p>
      )}
      <div className="cmt-actions">
        <button type="button" className="link" onClick={() => onChange({ ...item, liked: !item.liked })}>
          {item.liked ? "❤️ Đã thích" : "Thích"}
        </button>
        {onReply && <button type="button" className="link" onClick={() => setMode(mode === "reply" ? "" : "reply")}>Trả lời</button>}
        <button type="button" className="link" onClick={() => setMode(mode === "edit" ? "" : "edit")}>Sửa</button>
        <button type="button" className="link" onClick={onRemove}>Xóa</button>
      </div>
      {mode === "reply" && <InlineForm label="Viết trả lời..." onSubmit={(text) => { onReply(text); setMode(""); }} />}
    </div>
  );
}

const replace = (list, next) => list.map((c) => (c.id === next.id ? next : c));
const remove = (list, id) => list.filter((c) => c.id !== id);

function Comments({ comments, onAdd, onUpdate }) {
  return (
    <div className="comments">
      {comments.length === 0 && <p>Chưa có bình luận nào.</p>}
      {comments.map((c) => {
        const replies = c.replies || [];
        const setReplies = (next) => onUpdate(replace(comments, { ...c, replies: next }));
        return (
          <div key={c.id}>
            <Comment
              item={c}
              onChange={(next) => onUpdate(replace(comments, next))}
              onRemove={() => onUpdate(remove(comments, c.id))}
              onReply={(text) => setReplies([...replies, { id: Date.now(), text }])}
            />
            <div className="replies">
              {replies.map((r) => (
                <Comment key={r.id} item={r} onChange={(next) => setReplies(replace(replies, next))} onRemove={() => setReplies(remove(replies, r.id))} />
              ))}
            </div>
          </div>
        );
      })}
      <InlineForm label="Viết bình luận..." onSubmit={onAdd} />
    </div>
  );
}

export default Comments;
