import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Profile({ user, onLogout, onUpdateUser }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  // ✅ ONLY use user from App.jsx - this is abdul
  const avatar = user?.avatar || "https://i.pravatar.cc/150";

  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingAvatar, setSavingAvatar] = useState(false);

  useEffect(() => {
    if (!user?.email) {
      setMyPosts([]);
      setLoading(false);
      return;
    }

    const getPosts = (key) => {
      try { return JSON.parse(localStorage.getItem(key) || "[]"); } 
      catch { return []; }
    };

    // ✅ Check ALL places where a post could be saved
    const allPossible = [
      ...getPosts(`my_posts_${user.email}`),
      ...getPosts("blog_posts"),
      ...getPosts("posts"),
      ...getPosts("my_posts"),
      ...getPosts("all_posts"),
    ];

    const deleted = getPosts("deleted_posts");

    // ✅ Remove duplicates + deleted
    const seen = new Set();
    const mine = allPossible.filter((p) => {
      const id = p._id || p.id;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      if (deleted.includes(id)) return false;

      // ✅ Is this post MINE? Check email, name, or author
      const authorEmail = p.author?.email || p.authorEmail || p.email || "";
      const authorName = p.author?.name || p.author || "";
      const authorId = p.author?.id || p.authorId || p.userId || "";

      return (
        authorEmail === user.email ||
        authorName === user.name ||
        authorId === user._id ||
        authorId === user.id ||
        // If post has no author info, but was saved in my_posts_{email}, keep it
        p.isMine === true
      );
    });

    setMyPosts(mine);
    setLoading(false);
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newAvatar = reader.result;
      setSavingAvatar(true);
      const updatedUser = { ...user, avatar: newAvatar };
      localStorage.setItem(`avatar_${user.email}`, newAvatar);
      if (onUpdateUser) onUpdateUser(updatedUser);
      setSavingAvatar(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate("/signin");
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this post?")) return;
    const deleted = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
    deleted.push(id);
    localStorage.setItem("deleted_posts", JSON.stringify(deleted));
    setMyPosts((prev) => prev.filter((p) => (p._id || p.id) !== id));
  };

  return (
    <div className="min-h-screen bg-[#e8eaee] p-4 sm:p-5 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="relative shrink-0">
              <img src={avatar} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover" alt="" />
              <button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 bg-black text-white w-6 h-6 rounded-full text-[11px] flex items-center justify-center shadow" title="Change picture">✏️</button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl font-bold truncate">{user?.name}</h1>
              <p className="text-sm text-gray-500 break-all">{user?.email}</p>
              <button onClick={() => fileRef.current?.click()} className="text-xs text-blue-600 font-semibold underline mt-1">{savingAvatar ? "Saving..." : "Change picture"}</button>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto shrink-0">
            <Link to="/create" className="bg-black text-white px-4 py-2.5 rounded-full text-sm font-semibold text-center flex-1 sm:flex-none whitespace-nowrap">+ New Post</Link>
            <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2.5 rounded-full text-sm font-semibold flex-1 sm:flex-none whitespace-nowrap">Logout</button>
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
                <h3 className="font-bold ">{post.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-3 ">{post.description || post.content}</p>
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