"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useGameTimer } from "@/hooks/use-game-timer";
import { submitScoreAndFeedback } from "@/app/actions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import placeholderImages from "@/lib/placeholder-images.json";

const FEEDBACK_TIMEOUT = 15; // 15 seconds

export function FeedbackModal({
  score,
  onSubmitted,
}: {
  score: number;
  onSubmitted: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedBun, setSelectedBun] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const bunOptions = [
    { id: "vanilla-bun", name: "Classic Vanilla" },
    { id: "chocolate-bun", name: "Spiced Chocolate" },
  ];

  const handleTimeout = () => {
    setTimedOut(true);
    if (!selectedBun) {
      // If user hasn't selected anything, submit with empty feedback after timeout
      handleSubmit(true);
    }
  };
  
  const { timeLeft } = useGameTimer(FEEDBACK_TIMEOUT, handleTimeout);

  const handleSubmit = (isTimeout: boolean = false) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to submit a score.",
        variant: "destructive",
      });
      return;
    }
    
    const feedback = selectedBun || "No selection";

    startTransition(async () => {
      const result = await submitScoreAndFeedback({
        score,
        feedback: feedback,
        timeRemaining: isTimeout ? 0 : timeLeft,
        userId: user.uid,
      });

      if (result.success) {
        toast({
          title: "Success!",
          description: result.discountCode ? `${result.message} Code: ${result.discountCode}` : result.message,
        });
        onSubmitted();
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
        // still close modal but dont mark as submitted
        onSubmitted();
      }
    });
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[425px] md:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Unlock Your Score!</DialogTitle>
          <DialogDescription>
            Help us innovate! Choose your favorite new bun flavor to submit your score.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          {bunOptions.map((bun) => {
            const imageData = placeholderImages.placeholderImages.find(p => p.id === bun.id);
            return (
              <Card
                key={bun.id}
                onClick={() => !timedOut && setSelectedBun(bun.name)}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedBun === bun.name ? "ring-2 ring-primary border-primary" : "hover:shadow-md",
                  timedOut && "opacity-50 cursor-not-allowed"
                )}
              >
                <CardContent className="p-4 flex flex-col items-center gap-2">
                  {imageData && (
                    <Image
                      src={imageData.imageUrl}
                      alt={imageData.description}
                      width={150}
                      height={150}
                      className="rounded-lg object-cover"
                      data-ai-hint={imageData.imageHint}
                    />
                  )}
                  <p className="font-semibold">{bun.name}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-2">
            <p className="text-sm text-center text-muted-foreground">Time remaining: {timeLeft}s</p>
            <Progress value={(timeLeft / FEEDBACK_TIMEOUT) * 100} />
        </div>
        
        <DialogFooter>
          <Button
            onClick={() => handleSubmit()}
            disabled={!selectedBun || isPending || timedOut}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Score"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
