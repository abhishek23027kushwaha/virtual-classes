import mongoose, { type Document, type Model } from "mongoose";

export interface IOtpRateLimit extends Document {
  key: string;
  count: number;
  lastSentAt: Date;
  windowExpiresAt: Date;
}

const otpRateLimitSchema = new mongoose.Schema<IOtpRateLimit>({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    default: 0,
  },
  lastSentAt: {
    type: Date,
    required: true,
  },
  windowExpiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 },
  },
});

const OtpRateLimit: Model<IOtpRateLimit> = mongoose.model<IOtpRateLimit>(
  "OtpRateLimit",
  otpRateLimitSchema
);
export default OtpRateLimit;
