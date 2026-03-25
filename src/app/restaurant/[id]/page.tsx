"use client";

import { useState, useEffect, use } from "react";
import { RestaurantDetail, DishRecommendation } from "@/types";
import DishList from "@/components/DishList";

const cuisineEmojis: Record<string, string> = {
  italian: "🍝", pizza: "🍕", japanese: "🍣", chinese: "🥡", mexican: "🌮",
  indian: "🍛", thai: "🍜", korean: "🥘", american: "🍔", seafood: "🦐",
  french: "🥐", mediterranean: "🫒", vietnamese: "🍲", bakery: "🧁", cafe: "☕",
};

function getCuisineEmoji(types?: string[]): string {
  if (!types) return "🍽️";
  for (const type of types) {
    const lower = type.toLowerCase();
    for (const [key, emoji] of Object.entries(cuisineEmojis)) {
      if (lower.includes(key)) return emoji;
    }
  }
  return "🍽️";
}

export default function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [detail, setDetail] = useState<RestaurantDetail | null>(null);
  const [dishes, setDishes] = useState<DishRecommendation[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [loadingDishes, setLoadingDishes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pickright-favorites");
    if (saved) {
      const favs: string[] = JSON.parse(saved);
      setIsFavorite(favs.includes(id));
    }
  }, [id]);

  const toggleFavorite = () => {
    const saved = localStorage.getItem("pickright-favorites");
    const favs: string[] = saved ? JSON.parse(saved) : [];
    let updated: string[];
    if (favs.includes(id)) {
      updated = favs.filter((f) => f !== id);
    } else {
      updated = [...favs, id];
    }
    localStorage.setItem("pickright-favorites", JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/places/details?place_id=${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setDetail(data.result);

        // Auto-analyze reviews
        if (data.result.reviews && data.result.reviews.length > 0) {
          setLoadingDishes(true);
          try {
            const reviewRes = await fetch("/api/analyze-reviews", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                reviews: data.result.reviews.slice(0, 5),
                restaurantName: data.result.name,
              }),
            });
            const reviewData = await reviewRes.json();
            if (reviewRes.ok) setDishes(reviewData.dishes);
          } catch {
            // Non-critical: just don't show dishes
          } finally {
            setLoadingDishes(false);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load restaurant");
      } finally {
        setLoadingDetail(false);
      }
    }
    fetchDetail();
  }, [id]);

  if (loadingDetail) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-surface rounded w-1/4" />
            <div className="h-20 bg-surface rounded-2xl" />
            <div className="h-6 bg-surface rounded w-1/2" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-surface rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">😕</p>
          <p className="text-text-muted">{error || "Restaurant not found"}</p>
          <button
            onClick={() => window.history.back()}
            className="mt-4 bg-primary text-white px-6 py-2 rounded-xl text-sm font-medium"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto px-4 py-4">
        {/* Back + Favorite */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => window.history.back()}
            className="text-text-muted hover:text-text flex items-center gap-1 text-sm"
          >
            ← Back
          </button>
          <button
            onClick={toggleFavorite}
            className="text-2xl transition-transform active:scale-90"
          >
            {isFavorite ? "⭐" : "☆"}
          </button>
        </div>

        {/* Restaurant Header */}
        <div className="bg-surface border border-border rounded-2xl p-5 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-surface-light rounded-xl flex items-center justify-center text-4xl shrink-0">
              {getCuisineEmoji(detail.types)}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold">{detail.name}</h1>
              <p className="text-text-muted text-sm mt-1">{detail.formatted_address}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {detail.rating && (
                  <span className="flex items-center gap-1 text-sm">
                    <span className="text-yellow-500">★</span>
                    <span className="font-medium">{detail.rating}</span>
                    {detail.user_ratings_total && (
                      <span className="text-text-muted">({detail.user_ratings_total})</span>
                    )}
                  </span>
                )}
                {detail.opening_hours?.open_now !== undefined && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    detail.opening_hours.open_now
                      ? "bg-must-order/15 text-must-order"
                      : "bg-skip/15 text-skip"
                  }`}>
                    {detail.opening_hours.open_now ? "Open Now" : "Closed"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dish Rankings */}
        <div className="mb-6">
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            🏆 Best Dishes to Order
          </h2>
          <DishList dishes={dishes} loading={loadingDishes} />
        </div>

        {/* Reviews Section */}
        {detail.reviews && detail.reviews.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-3">💬 Reviews</h2>
            <div className="space-y-3">
              {detail.reviews.slice(0, 5).map((review, i) => (
                <div key={i} className="bg-surface border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-yellow-500 text-sm">
                      {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                    </span>
                    <span className="text-text-muted text-xs">{review.relative_time_description}</span>
                  </div>
                  <p className="text-sm text-text-muted leading-relaxed line-clamp-4">
                    {review.text}
                  </p>
                  <p className="text-xs text-text-muted mt-2">— {review.author_name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
