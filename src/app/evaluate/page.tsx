"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { getCirclesForUser } from "@/lib/firebase/social";
import type { Circle, User, TraitScore } from "@/lib/data";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/components/ui/use-toast";
import { Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function EvaluatePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user) {
      loadCircles();
    }
  }, [user]);

  async function loadCircles() {
    if (!user) return;
    try {
      const userCircles = await getCirclesForUser(user.id);
      setCircles(userCircles);
    } catch (error) {
      console.error("Error loading circles:", error);
      toast({
        title: "Error",
        description: "Failed to load circles. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleRatingChange(trait: string, value: number[]) {
    setRatings(prev => ({
      ...prev,
      [trait]: value[0]
    }));
  }

  async function handleSubmitRating() {
    if (!user || !selectedMember || !selectedCircle) return;

    try {
      await submitRating({
        fromUserId: user.id,
        toUserId: selectedMember.id,
        circleId: selectedCircle.id,
        circleName: selectedCircle.name,
        ratings,
      });

      toast({
        title: "Success",
        description: "Rating submitted successfully!",
      });

      setRatings({});
      setSelectedMember(null);
      loadCircles();
    } catch (error) {
      console.error("Error submitting rating:", error);
      toast({
        title: "Error",
        description: "Failed to submit rating. Please try again.",
        variant: "destructive",
      });
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Evaluate Members</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {circles.map((circle) => (
          <Card key={circle.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {circle.name}
                  <Badge variant="secondary">
                    <Users className="h-3 w-3 mr-1" />
                    {circle.members.length}
                  </Badge>
                </span>
              </CardTitle>
              <CardDescription>
                Select a member to evaluate
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {circle.members
                    .filter(member => member.id !== user?.id)
                    .map((member) => (
                      <Button
                        key={member.id}
                        variant="outline"
                        className="flex flex-col items-center p-4 h-auto"
                        onClick={() => {
                          setSelectedMember(member);
                          setSelectedCircle(circle);
                          setRatings({});
                        }}
                      >
                        <Avatar className="h-12 w-12 mb-2">
                          <AvatarImage src={member.photoUrl} alt={member.displayName} />
                          <AvatarFallback>{member.displayName[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{member.displayName}</span>
                      </Button>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedMember} onOpenChange={(open) => !open && setSelectedMember(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Rate {selectedMember?.displayName}</DialogTitle>
            <DialogDescription>
              Rate each trait from 1 to 10
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {selectedCircle?.traits.map((trait) => (
              <div key={trait.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">{trait.name}</label>
                  <span className="text-sm text-muted-foreground">
                    {ratings[trait.name] || 0}
                  </span>
                </div>
                <Slider
                  value={[ratings[trait.name] || 0]}
                  min={0}
                  max={10}
                  step={1}
                  onValueChange={(value) => handleRatingChange(trait.name, value)}
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={handleSubmitRating}>Submit Rating</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}