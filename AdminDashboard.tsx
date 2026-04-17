import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Settings } from "lucide-react";
import { trpc } from "@/lib/trpc";
import EventForm from "@/components/admin/EventForm";
import TeamForm from "@/components/admin/TeamForm";
import FixtureGenerator from "@/components/admin/FixtureGenerator";
import MatchControl from "@/components/admin/MatchControl";
import GalleryUpload from "@/components/admin/GalleryUpload";
import ExportResults from "@/components/admin/ExportResults";
import MatchCommentary from "@/components/admin/MatchCommentary";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("events");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);

  // Fetch events
  const { data: events, isLoading: eventsLoading } = trpc.events.list.useQuery();
  const { data: teams } = trpc.teams.getByEvent.useQuery(
    { eventId: selectedEventId! },
    { enabled: !!selectedEventId }
  );
  const { data: fixtures } = trpc.fixtures.getByEvent.useQuery(
    { eventId: selectedEventId! },
    { enabled: !!selectedEventId }
  );

  // Mutations (placeholder - delete endpoint not yet implemented)
  // const deleteEventMutation = trpc.events.delete.useMutation({
  //   onSuccess: () => {
  //     trpc.useUtils().events.list.invalidate();
  //   },
  // });

  const currentEvent = events?.find((e) => e.id === selectedEventId);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-serif font-bold">Tournament Control</h1>
            <p className="text-muted-foreground mt-1">Manage events, teams, and matches</p>
          </div>
          <Button onClick={() => setShowEventForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            New Event
          </Button>
        </div>

        {/* Event Selector */}
        {events && events.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-sm font-semibold text-muted-foreground">Select Event:</span>
              {events.map((event) => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEventId(event.id)}
                  className={`px-4 py-2 rounded transition-colors ${
                    selectedEventId === event.id
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  {event.name}
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Main Content */}
        {selectedEventId && currentEvent ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="teams">Teams</TabsTrigger>
              <TabsTrigger value="fixtures">Fixtures</TabsTrigger>
              <TabsTrigger value="matches">Matches</TabsTrigger>
              <TabsTrigger value="gallery">Gallery</TabsTrigger>
              <TabsTrigger value="export">Export</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            {/* Teams Tab */}
            <TabsContent value="teams" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">Teams</h2>
                <Button onClick={() => setShowTeamForm(true)} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team
                </Button>
              </div>

              {teams && teams.length > 0 ? (
                <div className="grid gap-4">
                  {teams.map((team) => (
                    <Card key={team.id as number} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{(team as any).name}</h3>
                          <p className="text-sm text-muted-foreground">{(team as any).department}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Captain: {(team as any).captainName} • {(team as any).captainPhone}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">No teams registered yet</p>
                </Card>
              )}

              {showTeamForm && (
                <TeamForm
                  eventId={selectedEventId}
                  onClose={() => setShowTeamForm(false)}
                />
              )}
            </TabsContent>

            {/* Fixtures Tab */}
            <TabsContent value="fixtures" className="space-y-4">
              <FixtureGenerator eventId={selectedEventId} teams={teams || []} />
            </TabsContent>

            {/* Matches Tab */}
            <TabsContent value="matches" className="space-y-4">
              <MatchControl eventId={selectedEventId} fixtures={fixtures || []} />
            </TabsContent>

            {/* Gallery Tab */}
            <TabsContent value="gallery" className="space-y-4">
              <GalleryUpload eventId={selectedEventId} />
            </TabsContent>

            {/* Export Tab */}
            <TabsContent value="export" className="space-y-4">
              <ExportResults eventId={selectedEventId} eventName={currentEvent.name} />
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-4">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Event Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold">Event Name</label>
                    <p className="text-muted-foreground">{currentEvent.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold">Sport Type</label>
                    <p className="text-muted-foreground">{currentEvent.sportType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold">Format</label>
                    <p className="text-muted-foreground">{currentEvent.format}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold">Public Link</label>
                    <code className="block bg-secondary p-2 rounded text-sm mt-2">
                      {`${window.location.origin}/event/${currentEvent.id}`}
                    </code>
                  </div>
                  <Button variant="outline" className="w-full">
                    Copy Link
                  </Button>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {events && events.length === 0
                ? "Create your first event to get started"
                : "Select an event to manage"}
            </p>
          </Card>
        )}

        {/* Event Form Modal */}
        {showEventForm && <EventForm onClose={() => setShowEventForm(false)} />}
      </div>
    </DashboardLayout>
  );
}
