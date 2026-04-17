import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Trophy, Calendar, MapPin, Users } from "lucide-react";
import MatchReactions from "@/components/MatchReactions";

export default function PublicEvent() {
  const { eventId } = useParams<{ eventId: string }>();
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  const eventIdNum = parseInt(eventId || "0");

  // Fetch event details
  const { data: event, isLoading: eventLoading } = trpc.events.getById.useQuery(
    { eventId: eventIdNum },
    { enabled: !!eventIdNum }
  );

  // Fetch teams
  const { data: teams } = trpc.teams.getByEvent.useQuery(
    { eventId: eventIdNum },
    { enabled: !!eventIdNum }
  );

  // Fetch fixtures with auto-refresh
  const { data: fixtures, refetch: refetchFixtures } = trpc.fixtures.getByEvent.useQuery(
    { eventId: eventIdNum },
    { enabled: !!eventIdNum }
  );

  // Fetch standings with auto-refresh
  const { data: standings, refetch: refetchStandings } = trpc.standings.getByEvent.useQuery(
    { eventId: eventIdNum },
    { enabled: !!eventIdNum }
  );

  // Fetch galleries
  const { data: galleries } = trpc.gallery.getByEvent.useQuery(
    { eventId: eventIdNum },
    { enabled: !!eventIdNum }
  );

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetchFixtures();
      refetchStandings();
    }, 5000);

    return () => clearInterval(interval);
  }, [refetchFixtures, refetchStandings]);

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Event not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-secondary/50">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-4xl font-serif font-bold mb-2">{event.name}</h1>
              <p className="text-muted-foreground">{event.sportType} • {event.format}</p>
            </div>
            <Trophy className="w-12 h-12 text-accent flex-shrink-0" />
          </div>

          {/* Event Info */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent" />
              <span className="text-sm">
                {event.startDate && new Date(event.startDate).toLocaleDateString()} - {event.endDate && new Date(event.endDate).toLocaleDateString()}
              </span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent" />
                <span className="text-sm">{event.venue}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-accent" />
              <span className="text-sm">{teams?.length || 0} Teams</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="fixtures" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="fixtures">Fixtures</TabsTrigger>
            <TabsTrigger value="standings">Standings</TabsTrigger>
            <TabsTrigger value="teams">Teams</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
          </TabsList>

          {/* Fixtures Tab */}
          <TabsContent value="fixtures" className="space-y-4 mt-6">
            <h2 className="text-2xl font-serif font-bold">Match Schedule</h2>
            {fixtures && fixtures.length > 0 ? (
              <div className="space-y-3">
                {fixtures.map((fixture: any) => (
                  <div key={fixture.id} className="space-y-3">
                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="text-center flex-1">
                              <p className="text-sm text-muted-foreground">Team A</p>
                              <p className="text-lg font-semibold">{fixture.teamAId}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Round {fixture.round}</p>
                              <p className="text-2xl font-bold text-accent">vs</p>
                              <p className={`text-xs font-semibold mt-1 px-2 py-1 rounded ${
                                fixture.status === "pending"
                                  ? "bg-yellow-500/20 text-yellow-600"
                                  : fixture.status === "live"
                                  ? "bg-red-500/20 text-red-600 animate-pulse"
                                  : "bg-green-500/20 text-green-600"
                              }`}>
                                {fixture.status === "live" ? "🔴 LIVE" : fixture.status.toUpperCase()}
                              </p>
                            </div>
                            <div className="text-center flex-1">
                              <p className="text-sm text-muted-foreground">Team B</p>
                              <p className="text-lg font-semibold">{fixture.teamBId}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                    <MatchReactions matchId={fixture.id} matchStatus={fixture.status} />
                  </div>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No fixtures scheduled yet</p>
              </Card>
            )}
          </TabsContent>

          {/* Standings Tab */}
          <TabsContent value="standings" className="space-y-4 mt-6">
            <h2 className="text-2xl font-serif font-bold">Leaderboard</h2>
            {standings && standings.length > 0 ? (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-secondary border-b border-border">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">Position</th>
                        <th className="px-4 py-3 text-left font-semibold">Team</th>
                        <th className="px-4 py-3 text-center font-semibold">Played</th>
                        <th className="px-4 py-3 text-center font-semibold">Won</th>
                        <th className="px-4 py-3 text-center font-semibold">Lost</th>
                        <th className="px-4 py-3 text-right font-semibold">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((standing: any, idx: number) => (
                        <tr key={standing.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                          <td className="px-4 py-3 font-semibold text-accent">{idx + 1}</td>
                          <td className="px-4 py-3">{standing.teamId}</td>
                          <td className="px-4 py-3 text-center">{standing.matchesPlayed}</td>
                          <td className="px-4 py-3 text-center text-green-600">{standing.wins}</td>
                          <td className="px-4 py-3 text-center text-red-600">{standing.losses}</td>
                          <td className="px-4 py-3 text-right font-bold text-accent">{standing.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No standings available yet</p>
              </Card>
            )}
          </TabsContent>

          {/* Teams Tab */}
          <TabsContent value="teams" className="space-y-4 mt-6">
            <h2 className="text-2xl font-serif font-bold">Teams</h2>
            {teams && teams.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {teams.map((team: any) => (
                  <Card key={team.id} className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{team.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{team.department}</p>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-semibold">Captain:</span> {team.captainName}</p>
                      {team.captainPhone && <p><span className="font-semibold">Phone:</span> {team.captainPhone}</p>}
                      {team.captainEmail && <p><span className="font-semibold">Email:</span> {team.captainEmail}</p>}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No teams registered yet</p>
              </Card>
            )}
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery" className="space-y-4 mt-6">
            <h2 className="text-2xl font-serif font-bold">Event Gallery</h2>
            {galleries && galleries.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-4">
                {galleries.map((gallery: any) => (
                  <Card key={gallery.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <img
                      src={gallery.url}
                      alt={gallery.caption || "Event photo"}
                      className="w-full h-48 object-cover"
                    />
                    {gallery.caption && (
                      <div className="p-3">
                        <p className="text-sm text-muted-foreground">{gallery.caption}</p>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No photos yet</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
