import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import { LeftNav, RightPanel } from "./components/Sidebars";
import Profile from "./components/Profile";
import { load, save } from "./utils/storage";
import "./components/extras.css";
import Stories from "./components/Stories";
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
  const [limit, setLimit] = useState(5);
  const [reloading, setReloading] = useState(false);
  const [nav, setNav] = useState("feed");
  const [pageSize, setPageSize] = useState(5);
  const [folders, setFolders] = useState(() => load("letters-social-folders", ["Học tập", "Đọc sau"]));
  const [folder, setFolder] = useState("");
  const [solvedFilter, setSolvedFilter] = useState("");
  const [newFolder, setNewFolder] = useState("");

  useEffect(() => {
    save("letters-social-folders", folders);
  }, [folders]);
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("letters-social-notes")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("letters-social-notes", JSON.stringify(notes));
  }, [notes]);

  const query = keyword.trim().toLowerCase();
  const filteredPosts = posts.filter(
    (post) =>
      !post.hidden &&
      (!solvedFilter || (post.topic === "Hỏi đáp" && !!post.solved === (solvedFilter === "solved"))) &&
      (view === "all" || (view === "mine" ? post.mine : post.saved && (!folder || post.folder === folder))) &&
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked) &&
      `${post.author} ${post.content}`.toLowerCase().includes(query)
  );
  const visiblePosts =
    sortBy === "likes"
      ? [...filteredPosts].sort((a, b) => b.likes - a.likes)
      : sortBy === "comments"
      ? [...filteredPosts].sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0))
      : filteredPosts;
  const orderedPosts = [...visiblePosts].sort((a, b) => !!b.pinned - !!a.pinned);
  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce((sum, p) => sum + (p.comments?.length || 0), 0);
  const isFiltering = selectedTopic !== "Tất cả" || likedOnly || solvedFilter !== "" || query !== "";

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      window.alert("Bộ nhớ trình duyệt đã đầy nên thay đổi mới chưa được lưu. Hãy xóa bớt bài có ảnh.");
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
    setSolvedFilter("");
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
      location: data.location,
      images: data.images,
      code: data.code,
      paper: data.paper,
      poll: data.poll,
    };
    setPosts((prev) => [newPost, ...prev]);
    notify("Bạn đã đăng một bài viết mới.");
    selectNav("feed");
    clearFilters();
    return true;
  } catch (err) {
    setSendError(err.message);
    return false;
  } finally {
    setSending(false);
  }
}

  function notify(text) {
    const time = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    setNotes((list) => [{ id: Date.now(), text, time, read: false }, ...list].slice(0, 20));
  }

  function selectNav(id) {
    setNav(id);
    setFolder("");
    if (id === "notifications") {
      setNotes((list) => list.map((n) => ({ ...n, read: true })));
      return;
    }
    if (id === "settings") return;
    clearFilters();
    setShowFeed(true);
    setLimit(pageSize);
    setView(id === "saved" ? "saved" : id === "profile" ? "mine" : "all");
    setSortBy(id === "explore" ? "likes" : "default");
  }

  function resetData() {
    if (!window.confirm("Xóa bài đã đăng, bình luận và khôi phục dữ liệu mẫu?")) return;
    setPosts(initialPosts);
    setNotes([]);
    selectNav("feed");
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
    notify(`Có bình luận mới: “${text.slice(0, 40)}”`);
    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, comments: [...(post.comments || []), comment] } : post
      )
    );
  }

  function handleEdit(id, content) {
    setPosts((current) => current.map((post) => (post.id === id ? { ...post, content } : post)));
  }

  function handleReact(id, reaction) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, reaction, liked: true, likes: post.likes + (post.liked ? 0 : 1) } : post
      )
    );
  }

  function searchTag(tag) {
    clearFilters();
    setView("all");
    setKeyword(tag);
  }

  async function reloadPosts() {
    setReloading(true);
    setError("");
    try {
      const apiPosts = await getPosts();
      setPosts((current) => {
        const ids = new Set(current.map((post) => post.id));
        return [...current, ...apiPosts.filter((post) => !ids.has(post.id))];
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setReloading(false);
    }
  }

  function updatePost(id, changes) {
    setPosts((current) => current.map((post) => (post.id === id ? { ...post, ...changes } : post)));
  }

  function handleVote(post, index) {
    const voted = post.poll.voted === index ? null : index;
    const options = post.poll.options.map((o, i) => ({
      ...o,
      votes: o.votes + (i === voted ? 1 : 0) - (i === post.poll.voted ? 1 : 0),
    }));
    updatePost(post.id, { poll: { options, voted } });
  }

  function addFolder(e) {
    e.preventDefault();
    const name = newFolder.trim();
    if (name && !folders.includes(name)) setFolders([...folders, name]);
    setNewFolder("");
  }

  function removeFolder() {
    setFolders(folders.filter((f) => f !== folder));
    setPosts((current) => current.map((post) => (post.folder === folder ? { ...post, folder: "" } : post)));
    setFolder("");
  }

  function handleSave(id) {
    setPosts((current) => current.map((post) => (post.id === id ? { ...post, saved: !post.saved } : post)));
  }

  return (
    <>
      <Header />
      <div className="layout">
      <LeftNav
        active={nav}
        badges={{ saved: posts.filter((p) => p.saved).length, notifications: notes.filter((n) => !n.read).length }}
        onSelect={selectNav}
      />
      <main className="page">
        <div className="actions">
          <button type="button" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
          </button>
          <button type="button" className="secondary" onClick={() => setShowFeed((v) => !v)}>
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
          <button type="button" className="secondary" onClick={reloadPosts} disabled={reloading || loading}>
            {reloading ? "Đang tải..." : "🔄 Tải lại"}
          </button>
        </div>

        {showForm && <CreatePostForm onAddPost={handleAddPost} sending={sending} location={selectedLocation} />}
        {sending && <p role="status">Đang gửi bài viết...</p>}
        {sendError && <p role="alert">{sendError}</p>}
        {loading && <p role="status">Đang tải bài viết từ API...</p>}
        {error && <p role="alert">{error}. Đang dùng dữ liệu có sẵn.</p>}

        {nav === "feed" && <Stories />}

        <div className="stats">
          <span><strong>{posts.length}</strong> bài viết</span>
          <span><strong>{totalLikes}</strong> lượt thích</span>
          <span><strong>{totalComments}</strong> bình luận</span>
        </div>

        {nav === "notifications" && (
          <section className="panel">
            <h2>Thông báo</h2>
            {notes.length === 0 && <p>Chưa có thông báo nào.</p>}
            {notes.map((n) => <p key={n.id}>{n.time} · {n.text}</p>)}
          </section>
        )}
        {nav === "settings" && (
          <section className="panel">
            <h2>Cài đặt</h2>
            <label>
              Số bài mỗi lần hiển thị{" "}
              <select value={pageSize} onChange={(e) => { setPageSize(+e.target.value); setLimit(+e.target.value); }}>
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>{" "}
            <button type="button" className="secondary" onClick={() => setNotes([])}>Xóa thông báo</button>
            <h3>Bài đã ẩn hoặc báo cáo</h3>
            {!posts.some((p) => p.hidden) && <p>Chưa có bài nào.</p>}
            {posts.filter((p) => p.hidden).map((p) => (
              <p key={p.id}>
                {p.author}: {p.content.slice(0, 50)} {p.report && <em>(Báo cáo: {p.report}) </em>}
                <button type="button" className="link" onClick={() => updatePost(p.id, { hidden: false, report: "" })}>Hiện lại</button>
              </p>
            ))}
          </section>
        )}

        {nav === "profile" && <Profile />}
        {view === "saved" && (
          <div className="folders">
            {["", ...folders].map((f) => (
              <button type="button" key={f} className={folder === f ? "" : "secondary"} onClick={() => setFolder(f)}>
                {f || "Tất cả bài đã lưu"}
              </button>
            ))}
            {folder && <button type="button" className="danger" onClick={removeFolder}>Xóa thư mục</button>}
            <form onSubmit={addFolder}>
              <input aria-label="Tên thư mục mới" placeholder="Thư mục mới" maxLength={30} value={newFolder} onChange={(e) => setNewFolder(e.target.value)} />
              <button type="submit">Thêm</button>
            </form>
          </div>
        )}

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
            <option>Hỏi đáp</option>
            <option>Sự kiện</option>
          </select>
          <select aria-label="Sắp xếp" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Mặc định</option>
            <option value="likes">Nhiều lượt thích</option>
            <option value="comments">Nhiều bình luận</option>
          </select>
          <select aria-label="Trạng thái hỏi đáp" value={solvedFilter} onChange={(e) => setSolvedFilter(e.target.value)}>
            <option value="">Mọi trạng thái</option>
            <option value="solved">Đã giải đáp</option>
            <option value="open">Chưa giải đáp</option>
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
            posts={orderedPosts.slice(0, limit)}
            isFiltering={isFiltering}
            isMineView={view === "mine"}
            isSavedView={view === "saved"}
            onSave={handleSave}
            folders={folders}
            onUpdate={updatePost}
            onVote={handleVote}
            onReact={handleReact}
            onTag={searchTag}
            onLike={handleLike}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onComment={handleAddComment}
          />
        )}
        {showFeed && visiblePosts.length > limit && (
          <button type="button" className="more" onClick={() => setLimit((n) => n + pageSize)}>
            Xem thêm bài viết ({visiblePosts.length - limit})
          </button>
        )}
      </main>
      <RightPanel
        posts={posts}
        topic={selectedTopic}
        onTopic={setSelectedTopic}
        onAuthor={searchTag}
        onExplore={() => selectNav("explore")}
        onReset={resetData}
      />
      </div>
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
