import { supabase } from "./supabase";

export type Education = { school: string; degree: string; year: string; gpa: string };
export type Experience = { role: string; org: string; period: string; detail: string };

export type Application = {
  photo: string; // data URL or storage URL
  fullName: string;
  email: string;
  phone: string;
  track: string;
  trackLabel: string;
  summary: string;
  educations: Education[];
  experiences: Experience[];
  skills: string;
  links: { github: string; linkedin: string; portfolio: string; other: string };
};

export const TRACKS: { value: string; label: string }[] = [
  { value: "ai-rd", label: "AI Researcher & Development" },
  { value: "ai-nlp", label: "AI NLP" },
  { value: "data", label: "Data Science" },
  { value: "agent", label: "AI Agent Builder" },
  { value: "uxui", label: "UX/UI Designer" },
  { value: "graphic", label: "Graphic Design" },
  { value: "marketing", label: "Marketing" },
  { value: "devops", label: "DevOps" },
  { value: "frontend", label: "Frontend Developer" },
  { value: "backend", label: "Backend Developer" },
  { value: "mobile", label: "Mobile Developer" },
  { value: "tester", label: "Tester" },
  { value: "3d", label: "3D Developer" },
  { value: "ops", label: "Business & Operation Support" },
  { value: "acc", label: "บัญชี" },
];

export const defaultApplication: Application = {
  photo: "",
  fullName: "",
  email: "",
  phone: "",
  track: "ai-rd",
  trackLabel: "AI Researcher & Development",
  summary: "",
  educations: [{ school: "", degree: "", year: "", gpa: "" }],
  experiences: [{ role: "", org: "", period: "", detail: "" }],
  skills: "",
  links: { github: "", linkedin: "", portfolio: "", other: "" },
};

/** Submit a new application to Supabase. Returns the inserted row id. */
export async function submitApplication(app: Application): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;

  // Assign random ai_score (between 50 and 95)
  const aiScore = Math.floor(Math.random() * (95 - 50 + 1)) + 50;

  const { data, error } = await supabase
    .from("applications")
    .insert({
      user_id: user?.id,
      photo_url: app.photo,
      full_name: app.fullName,
      email: app.email,
      phone: app.phone,
      track: app.track,
      track_label: app.trackLabel,
      summary: app.summary,
      educations: app.educations,
      experiences: app.experiences,
      skills: app.skills,
      links: app.links,
      status: "pending",
      score: aiScore, // assigning the random ai_score
    })
    .select("id")
    .single();

  if (error) throw error;
  return data.id as string;
}

/** Load a single application by id (for review / edit). */
export async function loadApplicationById(id: string): Promise<Application | null> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    photo: data.photo_url ?? "",
    fullName: data.full_name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    track: data.track ?? "",
    trackLabel: data.track_label ?? "",
    summary: data.summary ?? "",
    educations: (data.educations as Education[]) ?? [],
    experiences: (data.experiences as Experience[]) ?? [],
    skills: data.skills ?? "",
    links: (data.links as Application["links"]) ?? { github: "", linkedin: "", portfolio: "", other: "" },
  };
}

/** Fetch all applications (admin use). */
export async function listApplications() {
  const { data, error } = await supabase
    .from("applications")
    .select("id, full_name, email, track, track_label, status, ai_score, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/** Update application status (admin use). */
export async function updateApplicationStatus(id: string, status: "pending" | "approved" | "rejected") {
  const { error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id);

  if (error) throw error;
}
