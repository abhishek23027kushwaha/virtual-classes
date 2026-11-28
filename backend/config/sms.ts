import twilio from "twilio";

export const sendLoginOtpSms = async (
  toPhone: string,
  otp: string
): Promise<void> => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    throw new Error("Missing Twilio environment variables");
  }

  const client = twilio(accountSid, authToken);
  await client.messages.create({
    body: `Your login OTP is ${otp}. Valid for 5 minutes. Do not share it with anyone.`,
    from,
    to: toPhone,
  });
};
