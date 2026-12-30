import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import MapView from "./components/MapView";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const STORAGE_KEY = "letters-social-posts";

function loadPosts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialPosts;
  } catch {
    return initialPosts;
  }
}

function App() {
  const [posts, setPosts] = useState(loadPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [view, setView] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const query = keyword.trim().toLowerCase();
  const filteredPosts = posts.filter(
    (post) =>
      (view === "all" || post.mine) &&
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked) &&
      `${post.author} ${post.content}`.toLowerCase().includes(query)
  );
  const visiblePosts =
    sortBy === "likes"
      ? [...filteredPosts].sort((a, b) => b.likes - a.likes)
      : filteredPosts;
  const isFiltering = selectedTopic !== "Tất cả" || likedOnly || query !== "";

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      console.warn("Không lưu được bài viết");
    }
  }, [posts]);

  useEffect(() => {
  const controller = new AbortController();

  async function fetchApiPosts() {
    try {
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => {
        const ids = new Set(current.map((post) => post.id));
        return [...current, ...apiPosts.filter((post) => !ids.has(post.id))];
      });
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  fetchApiPosts();
  return () => controller.abort();
}, []);

  function clearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setKeyword("");
  }

  async function handleAddPost(data) {
  setSending(true);
  setSendError("");
  try {
    await sendPost(data);
    const newPost = {
      id: Date.now(),
      author: data.author,
      topic: data.topic,
      content: data.content,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      likes: 0,
      liked: false,
      mine: true,
    };
    setPosts((prev) => [newPost, ...prev]);
    clearFilters();
    return true;
  } catch (err) {
    setSendError(err.message);
    return false;
  } finally {
    setSending(false);
  }
}

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
          : post
      )
    );
  }

  function handleDelete(id) {
    setPosts((current) => current.filter((post) => post.id !== id));
  }

  function handleAddComment(id, text) {
    const comment = { id: Date.now(), text };
    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, comments: [...(post.comments || []), comment] } : post
      )
    );
  }

  function handleEdit(id, content) {
    setPosts((current) => current.map((post) => (post.id === id ? { ...post, content } : post)));
  }

  return (
    <>
      <Header />
      <main className="page">
        <div className="actions">
          <button type="button" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
          </button>
          <button type="button" className="secondary" onClick={() => setShowFeed((v) => !v)}>
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>

        {showForm && <CreatePostForm onAddPost={handleAddPost} sending={sending} />}
        {sending && <p role="status">Đang gửi bài viết...</p>}
        {sendError && <p role="alert">{sendError}</p>}
        {loading && <p role="status">Đang tải bài viết từ API...</p>}
        {error && <p role="alert">{error}. Đang dùng dữ liệu có sẵn.</p>}

        <div className="tabs">
          <button type="button" className={view === "all" ? "active" : ""} onClick={() => setView("all")}>
            Tất cả bài viết ({posts.length})
          </button>
          <button type="button" className={view === "mine" ? "active" : ""} onClick={() => setView("mine")}>
            Bài của tôi ({posts.filter((post) => post.mine).length})
          </button>
        </div>

        <div className="filters">
          <input
            type="search"
            aria-label="Tìm bài viết"
            placeholder="Tìm theo tên hoặc nội dung..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <select aria-label="Chủ đề" value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)}>
            <option>Tất cả</option>
            <option>Học tập</option>
            <option>Công nghệ</option>
            <option>Chia sẻ</option>
          </select>
          <select aria-label="Sắp xếp" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Mặc định</option>
            <option value="likes">Nhiều lượt thích</option>
          </select>
          <label>
            <input type="checkbox" checked={likedOnly} onChange={(e) => setLikedOnly(e.target.checked)} />
            Chỉ xem bài đã thích
          </label>
          {isFiltering && (
            <button type="button" className="secondary" onClick={clearFilters}>
              Xóa bộ lọc
            </button>
          )}
        </div>

        <p className="counter">
          Đang hiển thị {visiblePosts.length}/{posts.length} bài viết
        </p>

        {showFeed && (
          <NewsFeed
            posts={visiblePosts}
            isFiltering={isFiltering}
            isMineView={view === "mine"}
            onLike={handleLike}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onComment={handleAddComment}
          />
        )}
      </main>
      <Footer>
          <button type="button" onClick={() => setShowMap((v) => !v)}>
            {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
          </button>

          {showMap && (
            <section className="map-panel">
              <h2>Bản đồ cộng đồng</h2>
              <MapView onLocationChange={setSelectedLocation} />
              <p>
                {selectedLocation
                  ? `Đã chọn: ${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`
                  : "Nhấn vào bản đồ để chọn vị trí."}
              </p>
            </section>
          )}
        </Footer>
    </>
  );
}

export default App;
