import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Google Places API key not configured" }, { status: 500 });
  }

  const radius = 1609; // 1 mile in meters
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=restaurant&key=${apiKey}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return NextResponse.json({ error: data.error_message || data.status }, { status: 502 });
    }

    const results = (data.results || []).map((place: Record<string, unknown>) => ({
      place_id: place.place_id,
      name: place.name,
      vicinity: place.vicinity,
      rating: place.rating,
      user_ratings_total: place.user_ratings_total,
      types: place.types,
      geometry: place.geometry,
      photos: (place.photos as Array<Record<string, unknown>>)?.slice(0, 1).map((p) => ({
        photo_reference: p.photo_reference,
      })),
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "Failed to fetch nearby places" }, { status: 500 });
  }
}
