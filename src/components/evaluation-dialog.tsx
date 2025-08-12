"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { generateEvaluation, type EvaluationResult } from "@/lib/ai/evaluation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";

interface EvaluationDialogProps {
  circleId: string;
  onEvaluationComplete?: (result: EvaluationResult) => void;
}

export function EvaluationDialog({ circleId, onEvaluationComplete }: EvaluationDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  async function handleEvaluate() {
    if (!user || !content.trim()) return;

    setLoading(true);
    try {
      const evaluation = await generateEvaluation(user.uid, circleId, content);
      setResult(evaluation);
      onEvaluationComplete?.(evaluation);
      toast({
        title: "Evaluation Complete",
        description: "Your interaction has been evaluated successfully.",
      });
    } catch (error) {
      console.error("Error during evaluation:", error);
      toast({
        title: "Error",
        description: "Failed to generate evaluation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setOpen(false);
    setContent("");
    setResult(null);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Request Evaluation</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Social Interaction Evaluation</DialogTitle>
          <DialogDescription>
            Describe a recent social interaction or situation you'd like to evaluate.
            Be specific and include context, your actions, and the outcome.
          </DialogDescription>
        </DialogHeader>

        {!result ? (
          <>
            <div className="grid gap-4 py-4">
              <textarea
                className="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe your interaction here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={loading}
              />
            </div>
            <DialogFooter>
              <Button
                onClick={handleEvaluate}
                disabled={loading || !content.trim()}
              >
                {loading ? "Evaluating..." : "Evaluate"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="grid gap-4 py-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Overall Score</h4>
                <div className="flex items-center gap-4">
                  <Progress value={result.score} className="flex-1" />
                  <span className="text-sm font-medium">{result.score}/100</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">General Feedback</h4>
                <p className="text-sm text-muted-foreground">{result.feedback}</p>
              </div>

              <div>
                <h4 className="font-medium mb-2">Suggestions</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {result.suggestions.map((suggestion, i) => (
                    <li key={i}>{suggestion}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-2">Detailed Areas</h4>
                <div className="space-y-3">
                  {result.areas.map((area, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{area.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {area.score}/100
                        </span>
                      </div>
                      <Progress value={area.score} className="mb-1" />
                      <p className="text-sm text-muted-foreground">
                        {area.feedback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={handleClose}>Close</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
