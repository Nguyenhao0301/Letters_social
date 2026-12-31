import { useState } from "react";
import { load, save, resizeImage } from "../utils/storage";

const KEY = "letters-social-profile";

function Profile() {
  const [profile, setProfile] = useState(() => load(KEY, { name: "", bio: "", study: "", avatar: "", cover: "" }));
  const [message, setMessage] = useState("");

  const set = (field, value) => {
    setProfile((p) => ({ ...p, [field]: value }));
    setMessage("");
  };

  async function pick(field, file) {
    if (!file) return;
    try {
      set(field, await resizeImage(file));
    } catch {
      setMessage("Không đọc được ảnh này.");
    }
  }

  return (
    <section className="panel profile">
      <div className="cover" style={profile.cover ? { backgroundImage: `url(${profile.cover})` } : undefined} />
      <div className="profile-avatar">{profile.avatar ? <img src={profile.avatar} alt="Ảnh đại diện" /> : "👤"}</div>
      <h2>{profile.name || "Trang cá nhân"}</h2>
      <label>Họ tên <input value={profile.name} onChange={(e) => set("name", e.target.value)} /></label>
      <label>Giới thiệu <input value={profile.bio} onChange={(e) => set("bio", e.target.value)} /></label>
      <label>Sở thích, học tập <input value={profile.study} onChange={(e) => set("study", e.target.value)} /></label>
      <label>Ảnh đại diện <input type="file" accept="image/*" onChange={(e) => pick("avatar", e.target.files[0])} /></label>
      <label>Ảnh bìa <input type="file" accept="image/*" onChange={(e) => pick("cover", e.target.files[0])} /></label>
      <button type="button" onClick={() => setMessage(save(KEY, profile) ? "Đã lưu hồ sơ." : "Bộ nhớ đầy, hãy chọn ảnh nhỏ hơn.")}>
        Lưu hồ sơ
      </button>
      {message && <p role="status">{message}</p>}
    </section>
  );
}

export default Profile;
