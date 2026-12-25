import PostCard from "./PostCard";

function NewsFeed({ posts, isFiltering, isMineView, onLike, onDelete, onComment, onEdit }) {
  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        {isMineView && !isFiltering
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
        <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} onComment={onComment} onEdit={onEdit} />
      ))}
    </section>
  );
}

export default NewsFeed;
