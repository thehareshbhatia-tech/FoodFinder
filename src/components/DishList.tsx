"use client";

import { DishRecommendation } from "@/types";

const sentimentConfig = {
  "must-order": { label: "Must Order", bg: "bg-must-order/15", text: "text-must-order", border: "border-must-order/30" },
  solid: { label: "Solid Pick", bg: "bg-solid/15", text: "text-solid", border: "border-solid/30" },
  skip: { label: "Skip", bg: "bg-skip/15", text: "text-skip", border: "border-skip/30" },
};

const rankMedals = ["🥇", "🥈", "🥉"];

interface DishListProps {
  dishes: DishRecommendation[];
  loading?: boolean;
}

export default function DishList({ dishes, loading }: DishListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-surface border border-border rounded-xl p-4 animate-pulse">
            <div className="h-5 bg-surface-light rounded w-3/4 mb-2" />
            <div className="h-4 bg-surface-light rounded w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (dishes.length === 0) {
    return (
      <div className="text-center py-8 text-text-muted">
        <p className="text-4xl mb-3">🤔</p>
        <p>No specific dishes found in the reviews.</p>
        <p className="text-sm mt-1">Try a restaurant with more detailed reviews.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {dishes.map((dish, index) => {
        const config = sentimentConfig[dish.sentiment];
        const medal = rankMedals[index];

        return (
          <div
            key={dish.rank}
            className={`bg-surface border ${config.border} rounded-xl p-4 transition-all`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl shrink-0 mt-0.5">
                {medal || (
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-light text-sm font-bold text-text-muted">
                    {dish.rank}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-text">{dish.dish}</h4>
                  <span
                    className={`${config.bg} ${config.text} text-xs font-medium px-2 py-0.5 rounded-full`}
                  >
                    {config.label}
                  </span>
                </div>
                <p className="text-text-muted text-sm mt-1 leading-relaxed">{dish.reason}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
