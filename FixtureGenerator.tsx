import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Zap } from "lucide-react";

interface FixtureGeneratorProps {
  eventId: number;
  teams: any[];
}

export default function FixtureGenerator({ eventId, teams }: FixtureGeneratorProps) {
  const [selectedFormat, setSelectedFormat] = useState<"single_elimination" | "double_elimination" | "round_robin" | "league">("single_elimination");
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: fixtures, refetch } = trpc.fixtures.getByEvent.useQuery({ eventId });

  const generateMutation = trpc.fixtures.generate.useMutation({
    onSuccess: () => {
      toast.success("Fixtures generated successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleGenerate = async () => {
    if (teams.length < 2) {
      toast.error("At least 2 teams are required to generate fixtures");
      return;
    }

    setIsGenerating(true);
    generateMutation.mutate(
      { eventId, format: selectedFormat },
      {
        onSettled: () => setIsGenerating(false),
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold">Fixture Generator</h2>
        {fixtures && fixtures.length > 0 && (
          <span className="text-sm text-muted-foreground">{fixtures.length} matches generated</span>
        )}
      </div>

      {teams.length < 2 ? (
        <Card className="p-6 text-center border-destructive/50 bg-destructive/5">
          <p className="text-destructive">Register at least 2 teams before generating fixtures</p>
        </Card>
      ) : (
        <Card className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Tournament Format</label>
            <Select value={selectedFormat} onValueChange={(value: any) => setSelectedFormat(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single_elimination">Single Elimination</SelectItem>
                <SelectItem value="double_elimination">Double Elimination</SelectItem>
                <SelectItem value="round_robin">Round Robin</SelectItem>
                <SelectItem value="league">League</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-secondary/50 p-4 rounded text-sm">
            <p className="font-semibold mb-2">Teams: {teams.length}</p>
            <p className="text-muted-foreground">
              {selectedFormat === "single_elimination" && `${teams.length} teams will compete in knockout rounds`}
              {selectedFormat === "double_elimination" && `${teams.length} teams will compete with winners and losers brackets`}
              {selectedFormat === "round_robin" && `All ${teams.length} teams will play each other once`}
              {selectedFormat === "league" && `${teams.length} teams will compete in a league format`}
            </p>
          </div>

          <Button onClick={handleGenerate} disabled={isGenerating} className="w-full gap-2">
            <Zap className="w-4 h-4" />
            {isGenerating ? "Generating..." : "Generate Fixtures"}
          </Button>
        </Card>
      )}

      {/* Display Generated Fixtures */}
      {fixtures && fixtures.length > 0 && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Generated Matches</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {fixtures.map((fixture: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-secondary/50 rounded text-sm">
                <span className="font-semibold">Round {fixture.round}</span>
                <span className="text-muted-foreground">Team {fixture.teamAId} vs Team {fixture.teamBId}</span>
                <span className="text-xs text-muted-foreground">{fixture.status}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
