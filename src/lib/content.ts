import { z } from "zod";
import articleData from "../../content/education/articles.json";
import faqData from "../../content/faq/questions.json";
import programData from "../../content/home/programs.json";
import quizData from "../../content/quiz/questions.json";
import supportData from "../../content/support/messages.json";

const referenceSchema = z.object({ label: z.string(), url: z.string().url() });
const articleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  category: z.string(),
  readingTime: z.number().int().positive(),
  description: z.string(),
  illustration: z.string().startsWith("/illustrations/"),
  lastReviewed: z.string(),
  reviewStatus: z.string(),
  sections: z.array(z.object({ heading: z.string(), paragraphs: z.array(z.string()) })),
  references: z.array(referenceSchema),
});
const quizQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).length(2),
  correctAnswer: z.string(),
  explanation: z.string(),
  category: z.string(),
  source: z.string(),
});
const faqSchema = z.array(z.object({ question: z.string(), answer: z.string() }));
const programSchema = z.array(z.object({ kicker: z.string(), title: z.string(), description: z.string(), href: z.string() }));
const supportSchema = z.array(z.object({ message: z.string(), author: z.string() }));

export const articles = z.array(articleSchema).parse(articleData);
export const quizQuestions = z.array(quizQuestionSchema).parse(quizData);
export const faqs = faqSchema.parse(faqData);
export const programs = programSchema.parse(programData);
export const supportMessages = supportSchema.parse(supportData);
export type Article = (typeof articles)[number];
