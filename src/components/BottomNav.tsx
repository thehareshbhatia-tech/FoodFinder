"use client";

interface BottomNavProps {
  activeTab: "nearby" | "scan" | "favorites";
  onTabChange: (tab: "nearby" | "scan" | "favorites") => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: "nearby" as const, label: "Nearby", icon: "📍" },
    { id: "scan" as const, label: "Scan Menu", icon: "📷" },
    { id: "favorites" as const, label: "Favorites", icon: "⭐" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-0.5 px-4 py-2 transition-colors ${
              activeTab === tab.id
                ? "text-primary"
                : "text-text-muted hover:text-text"
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
