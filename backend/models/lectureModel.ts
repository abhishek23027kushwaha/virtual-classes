import mongoose, { type Document, type Model } from "mongoose";

export interface ILecture extends Document {
  lectureTitle: string;
  videoUrl?: string;
  isPreviewFree?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const lectureSchema = new mongoose.Schema<ILecture>(
  {
    lectureTitle: {
      type: String,
      required: true,
    },
    videoUrl: {
      type: String,
    },
    isPreviewFree: {
      type: Boolean,
    },
  },
  { timestamps: true }
);

const Lecture: Model<ILecture> = mongoose.model<ILecture>(
  "Lecture",
  lectureSchema
);

export default Lecture;
