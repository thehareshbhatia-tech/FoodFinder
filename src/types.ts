export interface Restaurant {
  place_id: string;
  name: string;
  vicinity: string;
  rating?: number;
  user_ratings_total?: number;
  types?: string[];
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  distance?: number;
  photos?: { photo_reference: string }[];
}

export interface DishRecommendation {
  dish: string;
  rank: number;
  reason: string;
  sentiment: "must-order" | "solid" | "skip";
}

export interface MenuDish {
  dish: string;
  price?: string;
  reason: string;
  rank: number;
}

export interface Review {
  author_name: string;
  rating: number;
  text: string;
  relative_time_description: string;
}

export interface RestaurantDetail {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  user_ratings_total?: number;
  reviews?: Review[];
  types?: string[];
  formatted_phone_number?: string;
  website?: string;
  opening_hours?: {
    open_now?: boolean;
    weekday_text?: string[];
  };
}
