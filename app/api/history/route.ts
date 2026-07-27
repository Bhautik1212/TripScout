import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SearchHistory from "@/models/SearchHistory";

export async function GET() {
  try {
    await connectToDatabase();

    const history = await SearchHistory.aggregate([
      { $sort: { searchedAt: -1 } },
      { $group: { _id: "$city", latestSearch: { $first: "$searchedAt" } } },
      { $sort: { latestSearch: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, city: "$_id", searchedAt: "$latestSearch" } },
    ]);

    return NextResponse.json({ history });
  } catch (error) {
    console.error("History route error", error);
    return NextResponse.json({ error: "Unable to fetch search history." }, { status: 500 });
  }
}
