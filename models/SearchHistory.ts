import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISearchHistory extends Document {
  city: string;
  searchedAt: Date;
}

const SearchHistorySchema = new Schema<ISearchHistory>({
  city: { type: String, required: true, trim: true },
  searchedAt: { type: Date, default: Date.now },
});

const SearchHistory: Model<ISearchHistory> =
  mongoose.models.SearchHistory || mongoose.model<ISearchHistory>("SearchHistory", SearchHistorySchema);

export default SearchHistory;
