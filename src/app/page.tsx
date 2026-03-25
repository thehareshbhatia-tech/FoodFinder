"use client";

import { useState, useEffect, useCallback } from "react";
import { Restaurant } from "@/types";
import RestaurantCard from "@/components/RestaurantCard";
import BottomNav from "@/components/BottomNav";
import MenuScanner from "@/components/MenuScanner";

function calculateDistance(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371e3;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"nearby" | "scan" | "favorites">("nearby");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("pickright-favorites");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  const fetchRestaurants = useCallback(async (lat: number, lng: number) => {
    try {
      const res = await fetch(`/api/places/nearby?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const withDistance = data.results.map((r: Restaurant) => ({
        ...r,
        distance: calculateDistance(
          lat, lng,
          r.geometry.location.lat, r.geometry.location.lng
        ),
      }));

      withDistance.sort((a: Restaurant, b: Restaurant) => (a.distance ?? 0) - (b.distance ?? 0));
      setRestaurants(withDistance);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load restaurants");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => fetchRestaurants(pos.coords.latitude, pos.coords.longitude),
      () => {
        setError("Location access denied. Please enable location permissions to find nearby restaurants.");
        setLoading(false);
      }
    );
  }, [fetchRestaurants]);

  const handleTabChange = (tab: "nearby" | "scan" | "favorites") => {
    setActiveTab(tab);
    if (tab === "scan") setScannerOpen(true);
  };

  const favoriteRestaurants = restaurants.filter((r) => favorites.includes(r.place_id));

  return (
    <main className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">
            <span className="text-primary">Pick</span>Right
          </h1>
          <p className="text-text-muted text-sm mt-0.5">Know what to order</p>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-4">
        {activeTab === "nearby" && (
          <>
            {loading && (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-surface border border-border rounded-2xl p-4 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-surface-light rounded-xl" />
                      <div className="flex-1">
                        <div className="h-5 bg-surface-light rounded w-3/4 mb-2" />
                        <div className="h-4 bg-surface-light rounded w-1/2 mb-2" />
                        <div className="h-4 bg-surface-light rounded w-1/3" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="text-center py-12">
                <p className="text-4xl mb-4">📍</p>
                <p className="text-text-muted">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 bg-primary hover:bg-primary-light text-white px-6 py-2 rounded-xl transition-colors text-sm font-medium"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && restaurants.length === 0 && (
              <div className="text-center py-12">
                <p className="text-4xl mb-4">🔍</p>
                <p className="text-text-muted">No restaurants found nearby.</p>
              </div>
            )}

            {!loading && !error && restaurants.length > 0 && (
              <div className="space-y-3">
                <p className="text-text-muted text-sm">
                  {restaurants.length} restaurants within 1 mile
                </p>
                {restaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.place_id}
                    restaurant={restaurant}
                    onClick={() => {
                      window.location.href = `/restaurant/${restaurant.place_id}`;
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "favorites" && (
          <div>
            {favoriteRestaurants.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-4xl mb-4">⭐</p>
                <p className="text-text-muted">No favorites yet.</p>
                <p className="text-text-muted text-sm mt-1">
                  Tap the star on a restaurant to save it here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-text-muted text-sm">
                  {favoriteRestaurants.length} favorites
                </p>
                {favoriteRestaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.place_id}
                    restaurant={restaurant}
                    onClick={() => {
                      window.location.href = `/restaurant/${restaurant.place_id}`;
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating scan button */}
      {activeTab === "nearby" && (
        <button
          onClick={() => setScannerOpen(true)}
          className="fixed bottom-20 right-4 w-14 h-14 bg-primary hover:bg-primary-light text-white rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-2xl transition-all active:scale-90 z-40"
        >
          📷
        </button>
      )}

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      <MenuScanner isOpen={scannerOpen} onClose={() => {
        setScannerOpen(false);
        if (activeTab === "scan") setActiveTab("nearby");
      }} />
    </main>
  );
}
