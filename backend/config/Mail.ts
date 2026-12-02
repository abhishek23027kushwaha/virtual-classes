import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const transporter = nodemailer.createTransport({
  service: "Gmail",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendLoginOtpEmail = async (
  to: string,
  otp: string
): Promise<void> => {
  await transporter.sendMail({
    from: process.env.EMAIL,
    to,
    subject: "Your Login OTP (Valid for 5 minutes)",
    html: `<p>Your 6-digit login OTP is <b>${otp}</b>. It expires in 5 minutes and can only be used once.</p>`,
  });
};

const sendMail = async (to: string, otp: string | number): Promise<void> => {
  await transporter.sendMail({
    from: process.env.EMAIL,
    to,
    subject: "Reset Your Password",
    html: `<p>Your OTP for Password Reset is <b>${otp}</b>.
        It expires in 5 minutes.</p>`,
  });
};

export default sendMail;
