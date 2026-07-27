import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SearchHistory from "@/models/SearchHistory";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();

  if (!city) {
    return NextResponse.json({ error: "A city is required." }, { status: 400 });
  }

  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Weather API key is missing." }, { status: 500 });
    }

    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
    );

    const weatherData = await weatherResponse.json();

    if (!weatherResponse.ok || weatherData.cod !== 200) {
      return NextResponse.json({ error: "Invalid city or weather service unavailable." }, { status: 404 });
    }

    await connectToDatabase();

    await SearchHistory.create({ city, searchedAt: new Date() });

    return NextResponse.json({
      city: weatherData.name,
      weather: {
        city: weatherData.name,
        temperature: weatherData.main.temp,
        description: weatherData.weather?.[0]?.description ?? "Clear skies",
        humidity: weatherData.main.humidity,
        windSpeed: weatherData.wind.speed,
      },
    });
  } catch (error) {
    console.error("Destination route error", error);
    return NextResponse.json({ error: "Unable to process weather request." }, { status: 500 });
  }
}
