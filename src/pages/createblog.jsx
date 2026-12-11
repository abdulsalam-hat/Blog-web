import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Createblog() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [imageMode, setImageMode] = useState("upload"); 
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  
  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImage(url);
    setPreview(url);
  };

  const removeImage = () => {
    setImage("");
    setPreview("");
    setImageUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            title,
            description,
            content: description,
            tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
            image: image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
          }),
        }
      );

      const savedData = await res.json().catch(() => ({}));
      const serverPost = savedData.post || savedData.data || savedData;

      const user = JSON.parse(localStorage.getItem("blog_user") || "{}");
      const finalImage = image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800";

      const newPost = {
        _id: serverPost._id || serverPost.id || `local-${Date.now()}`,
        title,
        description,
        content: description,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        image: finalImage,
        author: {
          _id: user._id || user.id,
          name: user.name || "You",
          email: user.email,
          avatar: user.avatar,
        },
        createdAt: new Date().toISOString(),
      };
      if (user.email) {
        const key = `my_posts_${user.email}`;
        const localPosts = JSON.parse(localStorage.getItem(key) || "[]");
        localPosts.unshift(newPost);
        localStorage.setItem(key, JSON.stringify(localPosts));
      }

      if (res.ok) navigate("/profile");
      else {
        
        navigate("/profile");
      }
    } catch {
      
      const user = JSON.parse(localStorage.getItem("blog_user") || "{}");
      const newPost = {
        _id: `local-${Date.now()}`,
        title,
        description,
        content: description,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        image: image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
        author: {
          _id: user._id || user.id,
          name: user.name || "You",
          email: user.email,
          avatar: user.avatar,
        },
        createdAt: new Date().toISOString(),
      };
      if (user.email) {
        const key = `my_posts_${user.email}`;
        const localPosts = JSON.parse(localStorage.getItem(key) || "[]");
        localPosts.unshift(newPost);
        localStorage.setItem(key, JSON.stringify(localPosts));
      }
      navigate("/profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto p-5 space-y-4">
      <Link to="/profile" className="text-sm underline">← Back to Profile</Link>
      <h1 className="text-xl font-bold">Create Post</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full border p-2 rounded"
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        className="w-full border p-2 rounded h-28"
        required
      />

      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Tags - e.g. Technology, Design"
        className="w-full border p-2 rounded"
      />

      <div>
        <label className="block text-sm font-semibold mb-2">Cover Image</label>

        <div className="flex bg-gray-100 rounded-full p-1 mb-3">
          <button
            type="button"
            onClick={() => setImageMode("upload")}
            className={`flex-1 py-1.5 rounded-full text-sm font-semibold ${imageMode === "upload" ? "bg-black text-white" : "text-gray-600"}`}
          >
            📸 Upload
          </button>
          <button
            type="button"
            onClick={() => setImageMode("url")}
            className={`flex-1 py-1.5 rounded-full text-sm font-semibold ${imageMode === "url" ? "bg-black text-white" : "text-gray-600"}`}
          >
            🔗 Image URL
          </button>
        </div>

        {imageMode === "upload" && !preview && (
          <label className="block w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:bg-gray-50">
            <p className="text-3xl">📸</p>
            <p className="text-sm font-semibold mt-2">Click to upload image</p>
            <p className="text-xs text-gray-400">From your phone / gallery</p>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        )}

        {/* URL MODE */}
        {imageMode === "url" && !preview && (
          <input
            value={imageUrl}
            onChange={handleUrlChange}
            placeholder="Paste image URL - https://..."
            className="w-full border p-2 rounded"
          />
        )}

        {/* PREVIEW - works for both */}
        {preview && (
          <div className="relative">
            <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full"
            >
              ✕ Remove
            </button>
            <p className="text-center text-xs text-gray-400 mt-2">
              {imageMode === "upload" ? "Uploaded from your device" : "From URL"}
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-black text-white py-2 rounded"
      >
        {loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
}