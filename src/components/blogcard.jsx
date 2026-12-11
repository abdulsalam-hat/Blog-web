import { useState } from "react";
import { useNavigate } from "react-router-dom"; 

export default function BlogCard({ post, onDelete }) {
  const data = post || {
    _id: 1,
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    category: "Coding",
    title: "How to Build a Blog Card in React with Tailwind CSS",
    excerpt: "Learn how to create a reusable, functional blog card component with likes, bookmarks, and beautiful hover effects in just a few minutes.",
    author: "John Doe",
    avatar: "https://i.pravatar.cc/100?img=12",
    date: "Dec 8, 2026",
    likes: 128,
  };

  const navigate = useNavigate(); 

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(data.likes || 128);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleLike = () => {
    setLiked(!liked);
    setLikes(likes + (liked ? -1 : 1));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${data._id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const goToDetail = () => {
    navigate(`/post/${data._id}`);
  };

  return (
    <article
      onClick={goToDetail}
      className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100 cursor-pointer"
    >
      
      <div className="relative h-48 overflow-hidden group">
        <img
          src={data.image}
          alt={data.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {data.category}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); setSaved(!saved); }} //  ADDED stopPropagation so save doesn't open detail
          className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:bg-white text-lg"
        >
          {saved ? "🔖" : "🏷️"}
        </button>
      </div>

      <div className="p-5">
        <h2 className="text-xl font-bold text-gray-900 leading-snug">
          {data.title}
        </h2>
        <p className={`text-gray-600 text-sm mt-2 ${expanded ? "" : "line-clamp-3"}`}>
          {data.excerpt}
        </p>
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className="text-blue-600 text-xs font-semibold mt-1 hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>

        
        <div className="flex items-center gap-3 mt-4">
          <img
            src={data.avatar}
            alt={data.author}
            className="w-9 h-9 rounded-full object-cover"
          />
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{data.author}</p>
            <p className="text-xs text-gray-500">{data.date} • {data.readTime}</p>
          </div>
          {saved && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
              Saved
            </span>
          )}
        </div>

        
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
          <button
            onClick={(e) => { e.stopPropagation(); toggleLike(); }} // ✅ ADDED stopPropagation
            className={`flex items-center gap-1.5 text-sm font-medium ${
              liked ? "text-red-500" : "text-gray-600 hover:text-red-500"
            }`}
          >
            {liked ? "❤️" : "🤍"} {likes}
          </button>

          <div className="flex gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleShare(); }}
              className="text-sm font-medium text-gray-600 hover:text-black px-2 py-1"
            >
              {copied ? "✅ Copied!" : "🔗 Share"}
            </button>
            
            <button
              onClick={(e) => { e.stopPropagation(); goToDetail(); }}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 px-2 py-1"
            >
              Read More →
            </button>
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(data._id); }}
                className="text-sm px-2 py-1 text-red-500 hover:text-red-700"
              >
                🗑️
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}