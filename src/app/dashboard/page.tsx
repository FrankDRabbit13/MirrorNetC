"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { getCirclesForUser } from "@/lib/firebase/social";
import type { Circle } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Users, Star } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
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
                Your ratings in this circle
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="space-y-4">
                {circle.traits.map((trait) => (
                  <div key={trait.name} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{trait.name}</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        <span>{trait.averageScore.toFixed(1)}</span>
                      </div>
                    </div>
                    <Progress value={trait.averageScore * 10} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}