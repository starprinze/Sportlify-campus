import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface TeamFormProps {
  eventId: number;
  onClose: () => void;
}

export default function TeamForm({ eventId, onClose }: TeamFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    captainName: "",
    captainPhone: "",
    captainEmail: "",
    playerCount: 11,
  });

  const registerTeamMutation = trpc.teams.register.useMutation({
    onSuccess: () => {
      toast.success("Team registered successfully!");
      trpc.useUtils().teams.getByEvent.invalidate({ eventId });
      onClose();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerTeamMutation.mutate({
      eventId,
      name: formData.name,
      department: formData.department,
      captainName: formData.captainName,
      captainPhone: formData.captainPhone || undefined,
      captainEmail: formData.captainEmail || undefined,
      playerCount: formData.playerCount,
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">Register Team</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Name */}
          <div className="space-y-2">
            <Label htmlFor="teamName">Team Name *</Label>
            <Input
              id="teamName"
              placeholder="e.g., Engineering Department"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          {/* Department */}
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            <Input
              id="department"
              placeholder="e.g., Engineering, HR, Sales"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              required
            />
          </div>

          {/* Captain Name */}
          <div className="space-y-2">
            <Label htmlFor="captainName">Captain Name *</Label>
            <Input
              id="captainName"
              placeholder="Full name"
              value={formData.captainName}
              onChange={(e) => setFormData({ ...formData, captainName: e.target.value })}
              required
            />
          </div>

          {/* Captain Phone */}
          <div className="space-y-2">
            <Label htmlFor="captainPhone">Captain Phone</Label>
            <Input
              id="captainPhone"
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={formData.captainPhone}
              onChange={(e) => setFormData({ ...formData, captainPhone: e.target.value })}
            />
          </div>

          {/* Captain Email */}
          <div className="space-y-2">
            <Label htmlFor="captainEmail">Captain Email</Label>
            <Input
              id="captainEmail"
              type="email"
              placeholder="captain@example.com"
              value={formData.captainEmail}
              onChange={(e) => setFormData({ ...formData, captainEmail: e.target.value })}
            />
          </div>

          {/* Player Count */}
          <div className="space-y-2">
            <Label htmlFor="playerCount">Number of Players</Label>
            <Input
              id="playerCount"
              type="number"
              min="1"
              value={formData.playerCount}
              onChange={(e) => setFormData({ ...formData, playerCount: parseInt(e.target.value) })}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={registerTeamMutation.isPending}>
              {registerTeamMutation.isPending ? "Registering..." : "Register Team"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
