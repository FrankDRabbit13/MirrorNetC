"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { getCirclesForUser, addUserToCircle, removeUserFromCircle, searchUsers } from "@/lib/firebase/social";
import type { Circle, User } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Users, UserPlus, UserMinus, Search, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function CirclesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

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

  async function handleSearch() {
    if (!user || !searchQuery.trim()) return;
    setSearching(true);
    try {
      const results = await searchUsers(searchQuery, user.id);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching users:", error);
      toast({
        title: "Error",
        description: "Failed to search users. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSearching(false);
    }
  }

  async function handleAddMember(userId: string) {
    if (!selectedCircle || !user) return;
    try {
      await addUserToCircle(selectedCircle.id, userId);
      toast({
        title: "Success",
        description: "Member added successfully!",
      });
      loadCircles();
    } catch (error) {
      console.error("Error adding member:", error);
      toast({
        title: "Error",
        description: "Failed to add member. Please try again.",
        variant: "destructive",
      });
    }
  }

  async function handleRemoveMember(userId: string) {
    if (!selectedCircle || !user) return;
    try {
      await removeUserFromCircle(user.id, userId, selectedCircle.id);
      toast({
        title: "Success",
        description: "Member removed successfully!",
      });
      loadCircles();
    } catch (error) {
      console.error("Error removing member:", error);
      toast({
        title: "Error",
        description: "Failed to remove member. Please try again.",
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
        <h1 className="text-3xl font-bold">My Circles</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {circles.map((circle) => (
          <Card key={circle.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {circle.name}
                  {circle.traits.some(t => t.averageScore > 0) && (
                    <Badge variant="secondary">
                      <Star className="h-3 w-3 mr-1" />
                      {(circle.traits.reduce((sum, t) => sum + t.averageScore, 0) / circle.traits.length).toFixed(1)}
                    </Badge>
                  )}
                </span>
              </CardTitle>
              <CardDescription>
                {circle.members.length} member{circle.members.length !== 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {circle.members.slice(0, 5).map((member) => (
                    <Avatar key={member.id} className="h-8 w-8">
                      <AvatarImage src={member.photoUrl} alt={member.displayName} />
                      <AvatarFallback>{member.displayName[0]}</AvatarFallback>
                    </Avatar>
                  ))}
                  {circle.members.length > 5 && (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm">
                      +{circle.members.length - 5}
                    </div>
                  )}
                </div>
                {circle.traits.length > 0 && (
                  <div className="space-y-2">
                    {circle.traits.map((trait) => (
                      <div key={trait.name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{trait.name}</span>
                          <span>{trait.averageScore.toFixed(1)}</span>
                        </div>
                        <Progress value={trait.averageScore * 10} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedCircle(circle)}
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Member
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Member to {circle.name}</DialogTitle>
                    <DialogDescription>
                      Search for users to add to your circle.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex gap-2 my-4">
                    <Input
                      placeholder="Search by name or email"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button onClick={handleSearch} disabled={searching}>
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {searchResults.map((result) => (
                      <div
                        key={result.id}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-muted"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar>
                            <AvatarImage src={result.photoUrl} alt={result.displayName} />
                            <AvatarFallback>{result.displayName[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{result.displayName}</div>
                            <div className="text-sm text-muted-foreground">
                              {result.email}
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleAddMember(result.id)}
                          disabled={circle.memberIds.includes(result.id)}
                        >
                          {circle.memberIds.includes(result.id) ? "Added" : "Add"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedCircle(circle)}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Manage
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Manage {circle.name} Members</DialogTitle>
                    <DialogDescription>
                      View and manage members in your circle.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    {circle.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-muted"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar>
                            <AvatarImage src={member.photoUrl} alt={member.displayName} />
                            <AvatarFallback>{member.displayName[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{member.displayName}</div>
                            <div className="text-sm text-muted-foreground">
                              {member.email}
                            </div>
                          </div>
                        </div>
                        {member.id !== user?.id && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveMember(member.id)}
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}