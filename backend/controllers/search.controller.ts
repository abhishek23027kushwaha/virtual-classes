import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { withOptimizedThumbnail } from "../config/cloudinary.js";
import Course from "../models/courseModel.js";

dotenv.config();

interface SearchWithAiBody {
  input?: string;
}

export const searchWithAi = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { input } = req.body as SearchWithAiBody;

    if (!input) {
      res.status(400).json({ message: "Search query is required" });
      return;
    }

    // case-insensitive
    const ai = new GoogleGenAI({});
    const prompt = `You are an intelligent assistant for an LMS platform. A user will type any query about what they want to learn. Your task is to understand the intent and return one **most relevant keyword** from the following list of course categories and levels:

- App Development  
- AI/ML  
- AI Tools  
- Data Science  
- Data Analytics  
- Ethical Hacking  
- UI UX Designing  
- Web Development  
- Others  
- Beginner  
- Intermediate  
- Advanced  

Only reply with one single keyword from the list above that best matches the query. Do not explain anything. No extra text.

Query: ${input}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const keyword = response.text as string;

    const courses = await Course.find({
      isPublished: true,
      $or: [
        { title: { $regex: input, $options: "i" } },
        { subTitle: { $regex: input, $options: "i" } },
        { description: { $regex: input, $options: "i" } },
        { category: { $regex: input, $options: "i" } },
        { level: { $regex: input, $options: "i" } },
      ],
    });

    if (courses.length > 0) {
      res.status(200).json(courses.map(withOptimizedThumbnail));
      return;
    } else {
      const courses = await Course.find({
        isPublished: true,
        $or: [
          { title: { $regex: keyword, $options: "i" } },
          { subTitle: { $regex: keyword, $options: "i" } },
          { description: { $regex: keyword, $options: "i" } },
          { category: { $regex: keyword, $options: "i" } },
          { level: { $regex: keyword, $options: "i" } },
        ],
      });
      res.status(200).json(courses.map(withOptimizedThumbnail));
      return;
    }
  } catch (error: unknown) {
    console.log(error);
  }
};
