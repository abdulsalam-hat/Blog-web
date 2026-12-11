import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Profile({ user, onLogout, onUpdateUser }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [avatar, setAvatar] = useState(user?.avatar || "https://i.pravatar.cc/100?img=12");
  const [savingAvatar, setSavingAvatar] = useState(false);

  useEffect(() => {
    if (user?.email) {
      const savedAvatar = localStorage.getItem(`avatar_${user.email}`);
      if (savedAvatar) {
        setAvatar(savedAvatar);
        return;
      }
    }
    if (user?.avatar) setAvatar(user.avatar);
  }, [user?.avatar, user?.email]);

  useEffect(() => {
    const fetchMyPosts = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(
          "https://field-notes-staging.up.railway.app/api/v1/posts",
          { headers: { Authorization: "Bearer " + token } }
        );
        const data = await res.json().catch(() => ({}));
        const allPosts = data.posts || data.data || data || [];

        // ✅ FIX: Strict check - never let undefined === undefined pass
        const myId = user?._id || user?.id;
        const myEmail = user?.email?.toLowerCase();

        const isMine = (p) => {
          const author = p.author;
          // author can be object, string id, or missing
          const authorId = typeof author === "object" ? author?._id || author?.id : author;
          const authorEmail = typeof author === "object" ? author?.email?.toLowerCase() : null;
          const postUserId = p.userId || p.user_id || p.authorId;

          // 1. Email match - strongest check
          if (myEmail && authorEmail && authorEmail === myEmail) return true;
          // 2. ID match - only if BOTH exist
          if (myId && authorId && String(authorId) === String(myId)) return true;
          if (myId && postUserId && String(postUserId) === String(myId)) return true;
          // 3. If no author info at all -> NOT mine, don't show
          return false;
        };

        let mine = Array.isArray(allPosts) ? allPosts.filter(isMine) : [];

        // ✅ Add locally saved posts - also filtered strictly
        if (user?.email) {
          const localPosts = JSON.parse(localStorage.getItem(`my_posts_${user.email}`) || "[]");
          const filteredLocal = localPosts.filter((p) => {
            const aEmail = p.author?.email?.toLowerCase();
            // Local post is mine if email matches OR it has no email but was saved under my key
            // We saved it under my key, so it's mine - but double-check if it has a different email
            if (aEmail && myEmail && aEmail !== myEmail) return false;
            return true;
          });
          mine = [...filteredLocal, ...mine];
        }

        const deletedIds = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
        const seen = new Set();
        mine = mine.filter((p) => {
          const id = String(p._id || p.id);
          if (deletedIds.includes(id)) return false;
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        });

        setMyPosts(mine);
      } catch {
        const localPosts = user?.email
          ? JSON.parse(localStorage.getItem(`my_posts_${user.email}`) || "[]")
          : [];
        const deletedIds = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
        setMyPosts(localPosts.filter((p) => !deletedIds.includes(String(p._id || p.id))));
      } finally {
        setLoading(false);
      }
    };
    fetchMyPosts();
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;
      setAvatar(base64);
      setSavingAvatar(true);

      if (user?.email) {
        localStorage.setItem(`avatar_${user.email}`, base64);
      }

      const saved = JSON.parse(localStorage.getItem("blog_user") || "{}");
      const updatedUser = { ...saved, ...user, avatar: base64 };
      localStorage.setItem("blog_user", JSON.stringify(updatedUser));
      if (onUpdateUser) onUpdateUser(updatedUser);

      const token = localStorage.getItem("token");
      try {
        await fetch("https://field-notes-staging.up.railway.app/api/v1/auth/me", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({ avatar: base64 }),
        });
      } catch {}
      setSavingAvatar(false);
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("blog_user");
    if (onLogout) onLogout();
    navigate("/signin");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    const token = localStorage.getItem("token");
    await fetch(
      `https://field-notes-staging.up.railway.app/api/v1/posts/${id}`,
      { method: "DELETE", headers: { Authorization: "Bearer " + token } }
    );
    const deleted = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
    if (!deleted.includes(String(id))) {
      deleted.push(String(id));
      localStorage.setItem("deleted_posts", JSON.stringify(deleted));
    }
    if (user?.email) {
      const key = `my_posts_${user.email}`;
      const localPosts = JSON.parse(localStorage.getItem(key) || "[]");
      localStorage.setItem(
        key,
        JSON.stringify(localPosts.filter((p) => String(p._id || p.id) !== String(id)))
      );
    }
    setMyPosts(myPosts.filter((p) => String(p._id || p.id) !== String(id)));
  };

  return (
    <div className="min-h-screen bg-[#e8eaee] p-5 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white p-5 rounded-2xl shadow flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img src={avatar} className="w-14 h-14 rounded-full object-cover" alt="" />
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 bg-black text-white w-6 h-6 rounded-full text-[11px] flex items-center justify-center shadow"
                title="Change picture"
              >
                ✏️
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold">{user?.name}</h1>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <button
                onClick={() => fileRef.current?.click()}
                className="text-xs text-blue-600 font-semibold underline mt-1"
              >
                {savingAvatar ? "Saving..." : "Change picture"}
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/create" className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold">+ New Post</Link>
            <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2 rounded-full text-sm font-semibold">Logout</button>
          </div>
        </div>

        <h2 className="font-bold text-lg mt-8 mb-4">My Posts ({myPosts.length})</h2>

        {loading ? (
          <p className="text-center text-gray-500">Loading your posts...</p>
        ) : myPosts.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">No posts yet. <Link to="/create" className="underline font-bold text-black">Create one</Link></p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myPosts.map((post) => (
              <div key={post._id || post.id} className="bg-white p-4 rounded-2xl shadow">
                {post.image && <img src={post.image} className="w-full h-32 object-cover rounded-xl mb-3" alt="" />}
                <h3 className="font-bold">{post.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-3">{post.description || post.content}</p>
                <p className="text-xs text-gray-400 mt-2">{post.tags?.join(", ")}</p>
                <button onClick={() => handleDelete(post._id || post.id)} className="text-red-500 text-xs font-semibold mt-3">Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}