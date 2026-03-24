import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import * as cheerio from "cheerio";
import { z } from "zod";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    // Step 1: Intelligent Crawling (Simulation of multi-page extraction)
    // We fetch the main page and extracts links.
    const response = await fetch(url.startsWith("http") ? url : `https://${url}`);
    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("title").text();
    const visibleText = $("body").text().slice(0, 3000); // Limit context
    const links = $("a").map((i, el) => $(el).attr("href")).get();
    
    // Classify links (keywords)
    const criticalLinks = links.filter(l => 
        l?.includes("policy") || l?.includes("shipping") || l?.includes("refund") || 
        l?.includes("terms") || l?.includes("contact") || l?.includes("about")
    ).slice(0, 5);

    // AI Multi-Layer Analysis Protocol
    const { object } = await generateObject({
      model: openai("gpt-4o"),
      schema: z.object({
        decision: z.enum(["APPROVE", "APPROVE WITH MONITORING", "REQUEST MORE INFO", "REJECT"]),
        risk_score: z.number().min(0).max(100),
        summary: z.string(),
        red_flags: z.array(z.string()),
        positive_signals: z.array(z.string()),
        policy_analysis: z.object({
          refund_type: z.string(),
          shipping_days_estimate: z.string(),
          policy_risk_flags: z.array(z.string())
        }),
        product_analysis: z.object({
          dropshipping_probability: z.number(),
          catalog_consistency_score: z.number(),
          counterfeit_risk: z.string(),
          product_quality_score: z.number()
        }),
        trust_analysis: z.object({
          trust_score: z.number(),
          ux_quality_score: z.number(),
          transparency_score: z.number(),
          trust_risk_flags: z.array(z.string())
        })
      }),
      system: `You are an advanced AI Risk Analysis System for payment processors. 
      Follow the 7-step analysis framework:
      1. Crawl analysis.
      2. Data extraction.
      3. Classification.
      4. Multi-layer Analysis (Policy, Product, Trust).
      5. Red Flag Detection.
      6. Scoring (Weights: 30% Policy, 30% Product, 40% Trust).
      7. Final Decision (APPROVE | APPROVE WITH MONITORING | REQUEST MORE INFO | REJECT).`,
      prompt: `Analyze the following merchant website data for URL: ${url}
      Title: ${title}
      Extracted Text: ${visibleText}
      Discovered Critical Links: ${criticalLinks.join(", ")}`,
    });

    return NextResponse.json(object);
  } catch (error: any) {
    console.error("Risk Analysis Error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
