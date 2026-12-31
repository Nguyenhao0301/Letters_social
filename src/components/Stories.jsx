import { useState } from "react";
import { load, save, resizeImage } from "../utils/storage";

const KEY = "letters-social-stories";
const DAY = 24 * 60 * 60 * 1000;
const fresh = (list) => list.filter((s) => Date.now() - s.id < DAY);

function Stories() {
  const [stories, setStories] = useState(() => fresh(load(KEY, [])));
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const profile = load("letters-social-profile", {});
  const open = stories.find((s) => s.id === openId);

  function update(list) {
    const next = fresh(list);
    if (!save(KEY, next)) return setError("Bộ nhớ đầy, hãy xóa bớt tin hoặc ảnh.");
    setStories(next);
    setError("");
    return true;
  }

  async function pick(e) {
    const file = e.target.files[0];
    try {
      setImage(file ? await resizeImage(file) : "");
    } catch {
      setError("Không đọc được ảnh này.");
    }
  }

  function submit(e) {
    e.preventDefault();
    if (!text.trim() && !image) return;
    const story = { id: Date.now(), name: profile.name || "Bạn", avatar: profile.avatar || "", text: text.trim(), image };
    if (update([story, ...stories])) {
      setText("");
      setImage("");
      setAdding(false);
    }
  }

  return (
    <section className="panel stories">
      <div className="story-row">
        <button type="button" className="story" onClick={() => setAdding((v) => !v)}>
          <span className="ring">＋</span>Đăng tin
        </button>
        {stories.map((s) => (
          <button type="button" className="story" key={s.id} onClick={() => setOpenId(openId === s.id ? null : s.id)}>
            <span className="ring">{s.avatar ? <img src={s.avatar} alt="" /> : s.name.charAt(0)}</span>
            {s.name}
          </button>
        ))}
      </div>

      {adding && (
        <form onSubmit={submit}>
          <input aria-label="Nội dung tin" placeholder="Tin của bạn..." maxLength={120} value={text} onChange={(e) => setText(e.target.value)} />
          <input aria-label="Ảnh cho tin" type="file" accept="image/*" onChange={pick} />
          <button type="submit" disabled={!text.trim() && !image}>Đăng</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}

      {open && (
        <div className="story-view">
          <small>{open.name} · {new Date(open.id).toLocaleString("vi-VN")}</small>
          {open.image && <img className="post-image" src={open.image} alt={`Tin của ${open.name}`} />}
          <p>{open.text}</p>
          <button type="button" className="secondary" onClick={() => setOpenId(null)}>Đóng</button>{" "}
          <button type="button" className="secondary" onClick={() => update(stories.filter((s) => s.id !== open.id))}>Xóa tin</button>
        </div>
      )}
    </section>
  );
}

export default Stories;
