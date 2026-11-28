import mongoose, { type Document, type Model } from "mongoose";

export interface IOtp extends Document {
  identifier: string;
  channel: "email" | "phone";
  otpHash: string;
  attempts: number;
  used: boolean;
  expiresAt: Date;
}

const otpSchema = new mongoose.Schema<IOtp>(
  {
    identifier: {
      type: String,
      required: true,
      index: true,
    },
    channel: {
      type: String,
      enum: ["email", "phone"],
      required: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    used: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

const Otp: Model<IOtp> = mongoose.model<IOtp>("Otp", otpSchema);
export default Otp;
