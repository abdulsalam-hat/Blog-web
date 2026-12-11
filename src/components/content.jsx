import { useNavigate } from "react-router-dom";

export default function Content({ user, posts, loading }) {
  const navigate = useNavigate();

  const handleCreateClick = () => {
    const token = localStorage.getItem("token");
    if (token || user) {
      navigate("/create");
    } else {
      navigate("/signin");
    }
  };

  return (
    <div className="text-center mt-6">
      <h1 className="text-[22px] font-bold leading-tight">
        Share your ideas with the world
      </h1>
      <p className="text-gray-500 text-[13px] mt-1 leading-snug">
        Discover stories, guides, and tutorials from the community.
        <br />
        Start writing and publish your own post in minutes.
      </p>

      <button
        onClick={handleCreateClick}
        className="bg-black text-white w-full py-2.5 rounded-lg text-[12px] font-bold mt-4"
      >
        {user ? `CREATE A POST AS ${user.name?.toUpperCase()}` : "CREATE YOUR FIRST POST"}
      </button>

      {loading && <p className="text-gray-400 text-[12px] mt-4">Loading posts...</p>}

      {!loading && posts && posts.length === 0 && (
        <p className="text-gray-400 text-[12px] mt-4">No posts yet. Be the first!</p>
      )}
    </div>
  );
}