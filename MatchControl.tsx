import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Play, Pause, CheckCircle } from "lucide-react";

interface MatchControlProps {
  eventId: number;
  fixtures: any[];
}

export default function MatchControl({ eventId, fixtures }: MatchControlProps) {
  const [selectedFixture, setSelectedFixture] = useState<any | null>(null);
  const [showScoreDialog, setShowScoreDialog] = useState(false);
  const [scores, setScores] = useState({ teamAScore: 0, teamBScore: 0 });

  const updateScoreMutation = trpc.matches.updateScore.useMutation({
    onSuccess: () => {
      toast.success("Score updated!");
      setShowScoreDialog(false);
      setScores({ teamAScore: 0, teamBScore: 0 });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleUpdateScore = async () => {
    if (!selectedFixture) return;

    updateScoreMutation.mutate({
      matchId: selectedFixture.id,
      teamAScore: scores.teamAScore,
      teamBScore: scores.teamBScore,
    });
  };

  const handleOpenScoreDialog = (fixture: any) => {
    setSelectedFixture(fixture);
    setScores({ teamAScore: 0, teamBScore: 0 });
    setShowScoreDialog(true);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-serif font-bold">Match Control</h2>

      {fixtures && fixtures.length > 0 ? (
        <div className="space-y-3">
          {fixtures.map((fixture: any) => (
            <Card key={fixture.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Team A</p>
                      <p className="text-lg font-semibold">{fixture.teamAId}</p>
                    </div>
                    <div className="text-center flex-1">
                      <p className="text-xs text-muted-foreground">Round {fixture.round}</p>
                      <p className="text-2xl font-bold text-accent">vs</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            fixture.status === "pending"
                              ? "bg-yellow-500/20 text-yellow-600"
                              : fixture.status === "live"
                              ? "bg-red-500/20 text-red-600"
                              : "bg-green-500/20 text-green-600"
                          }`}
                        >
                          {fixture.status.toUpperCase()}
                        </span>
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Team B</p>
                      <p className="text-lg font-semibold">{fixture.teamBId}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  {fixture.status === "pending" && (
                    <Button size="sm" variant="outline" className="gap-2">
                      <Play className="w-4 h-4" />
                      Start
                    </Button>
                  )}
                  {fixture.status === "live" && (
                    <Button size="sm" variant="outline" className="gap-2">
                      <Pause className="w-4 h-4" />
                      Pause
                    </Button>
                  )}
                  <Button
                    size="sm"
                    onClick={() => handleOpenScoreDialog(fixture)}
                    className="gap-2"
                  >
                    Update Score
                  </Button>
                  {fixture.status !== "finished" && (
                    <Button size="sm" variant="outline" className="gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Finish
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No fixtures to control. Generate fixtures first.</p>
        </Card>
      )}

      {/* Score Update Dialog */}
      <Dialog open={showScoreDialog} onOpenChange={setShowScoreDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Match Score</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Team A Score</Label>
              <Input
                type="number"
                min="0"
                value={scores.teamAScore}
                onChange={(e) => setScores({ ...scores, teamAScore: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label>Team B Score</Label>
              <Input
                type="number"
                min="0"
                value={scores.teamBScore}
                onChange={(e) => setScores({ ...scores, teamBScore: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setShowScoreDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateScore} disabled={updateScoreMutation.isPending}>
                {updateScoreMutation.isPending ? "Updating..." : "Update Score"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
