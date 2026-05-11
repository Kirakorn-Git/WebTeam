import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminSupabase } from "@/lib/adminAuth";
import { Users, UserPlus, Trash2, Shield, Plus, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/teams")({
  head: () => ({ meta: [{ title: "Manage Teams — Admin Portal" }] }),
  component: AdminTeams,
});

function AdminTeams() {
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);
  const [tns, setTns] = useState<any[]>([]);
  
  // Create Team Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [selectedMentor, setSelectedMentor] = useState("");

  // Manage Team Modal
  const [manageOpen, setManageOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [selectedTn, setSelectedTn] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch users
      const { data: users, error: usersError } = await adminSupabase.from("users").select("uid, email, role");
      if (usersError) throw usersError;
      
      const mentorUsers = users?.filter((u: any) => u.role === "MENTOR") || [];
      const tnUsers = users?.filter((u: any) => u.role === "TN") || [];
      setMentors(mentorUsers);
      setTns(tnUsers);

      // Fetch teams
      await fetchTeams();
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    const { data, error } = await adminSupabase
      .from("teams")
      .select("*, team_members(count)");
    if (error) throw error;
    setTeams(data || []);
  };

  const fetchTeamMembers = async (teamId: string) => {
    const { data, error } = await adminSupabase
      .from("team_members")
      .select("uid")
      .eq("team_id", teamId);
    if (error) {
      toast.error("Failed to load team members");
      return;
    }
    setTeamMembers(data || []);
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !selectedMentor) return;
    try {
      const { error } = await adminSupabase.from("teams").insert({
        name: newTeamName,
        mentor_uid: selectedMentor,
      });
      if (error) throw error;
      toast.success("Team created successfully");
      setCreateOpen(false);
      setNewTeamName("");
      setSelectedMentor("");
      fetchTeams();
    } catch (err: any) {
      toast.error("Failed to create team");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm("Are you sure you want to delete this team?")) return;
    try {
      const { error } = await adminSupabase.from("teams").delete().eq("team_id", teamId);
      if (error) throw error;
      toast.success("Team deleted");
      fetchTeams();
    } catch (err: any) {
      toast.error("Failed to delete team");
    }
  };

  const openManageModal = (team: any) => {
    setSelectedTeam(team);
    fetchTeamMembers(team.team_id);
    setManageOpen(true);
  };

  const handleAddMember = async () => {
    if (!selectedTn || !selectedTeam) return;
    try {
      const { error } = await adminSupabase.from("team_members").insert({
        team_id: selectedTeam.team_id,
        uid: selectedTn,
      });
      if (error) throw error;
      toast.success("Member added to team");
      setSelectedTn("");
      fetchTeamMembers(selectedTeam.team_id);
      fetchTeams();
    } catch (err: any) {
      if (err.code === "23505") toast.error("User is already in the team");
      else toast.error("Failed to add member");
    }
  };

  const handleRemoveMember = async (uid: string) => {
    try {
      const { error } = await adminSupabase.from("team_members").delete()
        .eq("team_id", selectedTeam.team_id)
        .eq("uid", uid);
      if (error) throw error;
      toast.success("Member removed");
      fetchTeamMembers(selectedTeam.team_id);
      fetchTeams();
    } catch (err: any) {
      toast.error("Failed to remove member");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-zinc-900">Manage Teams</h1>
            <p className="text-zinc-500 mt-1">Create teams and assign Mentors & Interns.</p>
          </div>
          <Button className="bg-zinc-900 text-white hover:bg-zinc-800" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Create Team
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teams.map(team => {
            const mentor = mentors.find(m => m.uid === team.mentor_uid);
            return (
              <div key={team.team_id} className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-zinc-900">{team.name}</h3>
                    <p className="text-sm text-zinc-500 flex items-center gap-1 mt-1">
                      <Shield className="h-3 w-3" /> Mentor: {mentor?.email || "Unknown"}
                    </p>
                  </div>
                  <div className="bg-zinc-100 text-zinc-600 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {team.team_members?.[0]?.count || 0} Members
                  </div>
                </div>
                
                <div className="mt-auto pt-6 flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={() => openManageModal(team)}>
                    Manage Members
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDeleteTeam(team.team_id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
          {teams.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-zinc-200 rounded-2xl">
              <Users className="h-12 w-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-zinc-500 font-medium">No teams created yet.</p>
            </div>
          )}
        </div>

        {/* Create Team Modal */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
              <DialogDescription>Assign a Mentor to lead this team.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTeam} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Team Name</Label>
                <Input required value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="e.g. Frontend Gen 1" />
              </div>
              <div className="space-y-2">
                <Label>Assign Mentor</Label>
                <Select value={selectedMentor} onValueChange={setSelectedMentor} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a Mentor" />
                  </SelectTrigger>
                  <SelectContent>
                    {mentors.map(mentor => (
                      <SelectItem key={mentor.uid} value={mentor.uid}>{mentor.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!newTeamName || !selectedMentor}>Create Team</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Manage Team Modal */}
        <Dialog open={manageOpen} onOpenChange={setManageOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Manage Team: {selectedTeam?.name}</DialogTitle>
              <DialogDescription>Add or remove Interns (Trainees) in this team.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="flex items-end gap-3">
                <div className="space-y-2 flex-1">
                  <Label>Add Intern</Label>
                  <Select value={selectedTn} onValueChange={setSelectedTn}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an Intern" />
                    </SelectTrigger>
                    <SelectContent>
                      {tns.map(tn => (
                        <SelectItem key={tn.uid} value={tn.uid}>{tn.email}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAddMember} disabled={!selectedTn}>
                  <UserPlus className="h-4 w-4 mr-2" /> Add
                </Button>
              </div>

              <div>
                <Label className="mb-2 block">Current Members</Label>
                <div className="border border-zinc-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-zinc-100">
                      {teamMembers.map(member => {
                        const user = tns.find(t => t.uid === member.uid);
                        return (
                          <tr key={member.uid} className="bg-white">
                            <td className="px-4 py-3">
                              <div className="font-medium text-zinc-900">{user?.email || "Unknown"}</div>
                              <div className="text-xs text-zinc-500">{member.uid}</div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-2" onClick={() => handleRemoveMember(member.uid)}>
                                Remove
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {teamMembers.length === 0 && (
                        <tr>
                          <td colSpan={2} className="px-4 py-6 text-center text-zinc-500">No members in this team.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setManageOpen(false)}>Done</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
