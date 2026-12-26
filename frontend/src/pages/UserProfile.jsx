import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import RecipeCard from "../components/RecipeCard";

export default function UserProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get(`/users/${id}`)
      .then(({ data }) => setProfile(data))
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return <p className="text-center py-16 text-gray-400">User not found.</p>;
  }

  if (!profile) return <p className="text-center py-16 text-gray-400">Loading...</p>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-6 mb-8">
        <h1 className="text-xl font-bold text-[var(--color-charcoal)]">{profile.name}</h1>
      </div>

      <h2 className="text-lg font-semibold text-[var(--color-charcoal)] mb-4">
        Public recipes {profile.recipes.length > 0 && `(${profile.recipes.length})`}
      </h2>

      {profile.recipes.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">🍽️</p>
          <p>No public recipes yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {profile.recipes.map((recipe) => (
            <RecipeCard key={recipe._id} recipe={recipe} publicView />
          ))}
        </div>
      )}
    </div>
  );
}
