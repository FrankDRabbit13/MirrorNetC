import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Google AI with your API key
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GOOGLE_AI_KEY || "");

export interface EvaluationResult {
  score: number;
  feedback: string;
  suggestions: string[];
  areas: {
    name: string;
    score: number;
    feedback: string;
  }[];
}

export async function generateEvaluation(
  userId: string,
  circleId: string,
  content: string
): Promise<EvaluationResult> {
  try {
    // Get the model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Create the prompt
    const prompt = `
      Please evaluate the following social interaction content and provide a detailed analysis:
      
      ${content}
      
      Please provide:
      1. An overall score (1-100)
      2. General feedback
      3. Specific suggestions for improvement
      4. Detailed evaluation of the following areas:
         - Communication clarity
         - Emotional intelligence
         - Active listening
         - Constructive feedback
         - Conflict resolution (if applicable)
      
      Format the response in JSON with the following structure:
      {
        "score": number,
        "feedback": "string",
        "suggestions": ["string"],
        "areas": [
          {
            "name": "string",
            "score": number,
            "feedback": "string"
          }
        ]
      }
    `;

    // Generate the response
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    const evaluation = JSON.parse(text) as EvaluationResult;

    return evaluation;
  } catch (error) {
    console.error("Error generating evaluation:", error);
    throw new Error("Failed to generate evaluation. Please try again.");
  }
}

export async function generateGoalSuggestions(
  userId: string,
  evaluations: EvaluationResult[]
): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Create a summary of the evaluations
    const evaluationSummary = evaluations.map(eval => ({
      score: eval.score,
      areas: eval.areas.map(area => ({
        name: area.name,
        score: area.score
      }))
    }));

    const prompt = `
      Based on these evaluation results:
      ${JSON.stringify(evaluationSummary, null, 2)}
      
      Please suggest 3-5 specific, actionable goals for improvement.
      Focus on the areas with the lowest scores and provide realistic,
      measurable goals that can be achieved within 1-2 weeks.
      
      Format the response as a JSON array of strings.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    const suggestions = JSON.parse(text) as string[];

    return suggestions;
  } catch (error) {
    console.error("Error generating goal suggestions:", error);
    throw new Error("Failed to generate goal suggestions. Please try again.");
  }
}

export async function generateProgressAnalysis(
  userId: string,
  previousEvaluations: EvaluationResult[],
  currentEvaluation: EvaluationResult
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
      Compare these previous evaluation results:
      ${JSON.stringify(previousEvaluations, null, 2)}
      
      With this current evaluation:
      ${JSON.stringify(currentEvaluation, null, 2)}
      
      Please provide a detailed analysis of the progress made, including:
      1. Overall trend
      2. Areas of improvement
      3. Areas that need more focus
      4. Specific examples of progress
      
      Format the response as a detailed paragraph.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating progress analysis:", error);
    throw new Error("Failed to generate progress analysis. Please try again.");
  }
}
