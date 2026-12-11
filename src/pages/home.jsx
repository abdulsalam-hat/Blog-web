import { useState, useEffect } from "react";
import Navbar from "../components/navbar";
import Content from "../components/content";

export default function Home({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://field-notes-staging.up.railway.app/api/v1/posts")
      .then((res) => res.json())
      .then((data) => {
        const list = data.data || data.posts || data;
        let all = Array.isArray(list) ? [...list] : [];

        
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith("my_posts_")) {
            try {
              const local = JSON.parse(localStorage.getItem(key) || "[]");
              if (Array.isArray(local)) all = [...local, ...all];
            } catch {}
          }
        });

        const deletedIds = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
        const seen = new Set();
        all = all.filter((p) => {
          const id = String(p._id || p.id);
          if (deletedIds.includes(id)) return false;
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        });

        setPosts(all);
      })
      .catch((err) => {
        console.error("Failed to fetch posts:", err);
        let all = [];
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith("my_posts_")) {
            try {
              const local = JSON.parse(localStorage.getItem(key) || "[]");
              if (Array.isArray(local)) all = [...local, ...all];
            } catch {}
          }
        });
        const deletedIds = JSON.parse(localStorage.getItem("deleted_posts") || "[]");
        setPosts(all.filter((p) => !deletedIds.includes(String(p._id || p.id))));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#e8eaee] font-sans w-full overflow-x-hidden">
      <div className="mx-auto w-full px-3 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-6
                      max-w-full md:max-w-3xl lg:max-w-6xl xl:max-w-7xl">
        <div className="bg-white w-full p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl shadow-md sm:shadow-xl">
          <Content posts={posts} loading={loading} />
        </div>
        <div className="mt-4 sm:mt-5 lg:mt-6 w-full">
          <Navbar posts={posts} />
        </div>
      </div>
    </div>
  );
}