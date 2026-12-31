import PostCard from "./PostCard";

function NewsFeed({ posts, isFiltering, isMineView, onLike, onDelete, onComment, onEdit, isSavedView, onSave, folders, onUpdate, onVote, onReact, onTag }) {
  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        {isSavedView && !isFiltering
          ? "Bạn chưa lưu bài nào. Bấm “Lưu bài” ở bài bạn muốn đọc lại."
          : isMineView && !isFiltering
          ? "Bạn chưa đăng bài nào. Bấm “Tạo bài viết” để bắt đầu!"
          : isFiltering
          ? "Không có bài viết phù hợp. Hãy thử xóa bộ lọc."
          : "Chưa có bài viết nào. Hãy đăng bài đầu tiên!"}
      </p>
    );
  }

  return (
    <section className="feed">
      <h2>Bảng tin</h2>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} onComment={onComment} onEdit={onEdit} onSave={onSave} folders={folders} onUpdate={onUpdate} onVote={onVote} onReact={onReact} onTag={onTag} />
      ))}
    </section>
  );
}

export default NewsFeed;
