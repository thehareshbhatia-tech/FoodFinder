"use client";

import { Restaurant } from "@/types";

const cuisineEmojis: Record<string, string> = {
  italian: "🍝",
  pizza: "🍕",
  japanese: "🍣",
  sushi: "🍣",
  chinese: "🥡",
  mexican: "🌮",
  indian: "🍛",
  thai: "🍜",
  korean: "🥘",
  american: "🍔",
  burger: "🍔",
  seafood: "🦐",
  french: "🥐",
  mediterranean: "🫒",
  vietnamese: "🍲",
  bakery: "🧁",
  cafe: "☕",
  dessert: "🍰",
  bar: "🍺",
  steak: "🥩",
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

function formatDistance(meters?: number): string {
  if (!meters) return "";
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1609.34).toFixed(1)}mi`;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick: () => void;
}

export default function RestaurantCard({ restaurant, onClick }: RestaurantCardProps) {
  const emoji = getCuisineEmoji(restaurant.types);
  const cuisineType = restaurant.types
    ?.filter((t) => !["restaurant", "food", "point_of_interest", "establishment"].includes(t))
    ?.[0]
    ?.replace(/_/g, " ") || "Restaurant";

  return (
    <button
      onClick={onClick}
      className="w-full bg-surface hover:bg-surface-light border border-border rounded-2xl p-4 text-left transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98]"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 bg-surface-light rounded-xl flex items-center justify-center text-3xl shrink-0">
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text truncate text-lg">{restaurant.name}</h3>
          <p className="text-text-muted text-sm capitalize mt-0.5">{cuisineType}</p>
          <div className="flex items-center gap-3 mt-2">
            {restaurant.rating && (
              <span className="flex items-center gap-1 text-sm">
                <span className="text-yellow-500">★</span>
                <span className="font-medium">{restaurant.rating}</span>
                {restaurant.user_ratings_total && (
                  <span className="text-text-muted">({restaurant.user_ratings_total})</span>
                )}
              </span>
            )}
            {restaurant.distance !== undefined && (
              <span className="text-text-muted text-sm">
                {formatDistance(restaurant.distance)}
              </span>
            )}
          </div>
        </div>
        <div className="text-text-muted text-xl mt-1">›</div>
      </div>
    </button>
  );
}
