import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminSupabase } from "@/lib/adminAuth";
import { uploadImage } from "@/lib/storage";
import { Briefcase, Plus, Pencil, Trash2, Loader2, ExternalLink, Image as ImageIcon, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { MarkdownEditor } from "@/components/editor/MarkdownEditor";

export const Route = createFileRoute("/admin/services")({
  head: () => ({ meta: [{ title: "Manage Services — Admin Portal" }] }),
  component: AdminServices,
});

function AdminServices() {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch services with user info
      const { data: servicesData, error: servicesError } = await adminSupabase
        .from("services")
        .select(`
          *,
          users (
            uid,
            email,
            role
          )
        `)
        .order("created_at", { ascending: false });
      
      if (servicesError) throw servicesError;
      setServices(servicesData || []);

      // Fetch possible owners (MENTOR and ADMIN)
      const { data: usersData, error: usersError } = await adminSupabase
        .from("users")
        .select("uid, email, role")
        .in("role", ["MENTOR", "ADMIN", "TN"]);
        
      if (usersError) throw usersError;
      setUsers(usersData || []);
      
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to fetch services.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const { error } = await adminSupabase.from("services").delete().eq("service_id", id);
      if (error) throw error;
      toast.success("Service deleted successfully");
      fetchData();
    } catch (err: any) {
      toast.error("Failed to delete service");
    }
  };

  const filteredServices = services.filter(s => 
    s.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.users?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-zinc-900">Manage Services</h1>
            <p className="text-zinc-500 mt-1">Create and manage marketplace services.</p>
          </div>
          <Button className="bg-zinc-900 text-white hover:bg-zinc-800 shrink-0" onClick={() => { setEditingService(null); setModalOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" /> Create Service
          </Button>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden mb-8">
          <div className="p-4 border-b border-zinc-100 flex items-center gap-2 bg-zinc-50/50">
            <Search className="h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search services by title or owner email..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border-none shadow-none bg-transparent focus-visible:ring-0 px-0"
            />
          </div>
          
          <div className="grid gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map(service => (
              <div key={service.service_id} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-md flex flex-col">
                <div className="aspect-video w-full overflow-hidden bg-zinc-100 relative">
                  {service.images && service.images.length > 0 ? (
                    <img src={service.images[0]} alt={service.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-300">
                      <ImageIcon className="h-10 w-10 opacity-50" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-zinc-900/80 text-white backdrop-blur-sm border-none">
                      ฿{service.price.toLocaleString()}
                    </Badge>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="mb-4">
                    <h4 className="line-clamp-1 font-bold text-zinc-900 text-lg">{service.title}</h4>
                    <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1">
                      <Briefcase className="h-3 w-3" /> Owner: {service.users?.email}
                    </p>
                  </div>
                  
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4 border-t border-zinc-50">
                    <Button size="sm" variant="outline" className="h-8 px-3 text-xs rounded-lg" asChild>
                      <a href={`${window.location.origin}/services/${service.uid}/${service.slug}`} target="_blank" rel="noreferrer">
                        View Page <ExternalLink className="ml-1.5 h-3 w-3" />
                      </a>
                    </Button>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-primary hover:bg-primary/5" onClick={() => { setEditingService(service); setModalOpen(true); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-destructive hover:bg-destructive/5" onClick={() => handleDelete(service.service_id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredServices.length === 0 && (
              <div className="col-span-full py-12 text-center text-zinc-500 border-2 border-dashed border-zinc-100 rounded-3xl">
                No services found.
              </div>
            )}
          </div>
        </div>

        {modalOpen && (
          <ServiceModal 
            isOpen={modalOpen} 
            onClose={() => setModalOpen(false)} 
            users={users}
            editingService={editingService}
            onSuccess={() => {
              fetchData();
              setModalOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

function ServiceModal({ isOpen, onClose, users, editingService, onSuccess }: any) {
  const [formData, setFormData] = useState({
    uid: "",
    title: "",
    description_md: "",
    price: "",
    images: [] as string[],
  });

  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingService) {
      setFormData({
        uid: editingService.uid,
        title: editingService.title,
        description_md: editingService.description_md || "",
        price: editingService.price.toString(),
        images: editingService.images || [],
      });
    } else {
      setFormData({
        uid: "",
        title: "",
        description_md: "",
        price: "",
        images: [],
      });
    }
  }, [editingService]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    if (formData.images.length + files.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }

    try {
      setUploading(true);
      const newUrls = [...formData.images];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadImage(file, "services");
        newUrls.push(url);
      }
      
      setFormData({ ...formData, images: newUrls });
      toast.success("Images uploaded!");
    } catch (err: any) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.uid || !formData.title || !formData.price) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).substring(2, 7);
      
      const payload = {
        uid: formData.uid,
        title: formData.title,
        description_md: formData.description_md,
        price: parseFloat(formData.price),
        images: formData.images,
        slug: editingService ? editingService.slug : slug,
      };

      if (editingService) {
        const { error } = await adminSupabase
          .from("services")
          .update(payload)
          .eq("service_id", editingService.service_id);
        if (error) throw error;
        toast.success("Service updated!");
      } else {
        const { error } = await adminSupabase
          .from("services")
          .insert(payload);
        if (error) throw error;
        toast.success("Service created!");
      }
      onSuccess();
    } catch (err: any) {
      toast.error("Failed to save service");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingService ? "Edit Service" : "Create New Service"}</DialogTitle>
          <DialogDescription>Fill in the details for the marketplace service.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Service Owner (Mentor/Admin/TN)</Label>
              <Select value={formData.uid} onValueChange={(v) => setFormData({ ...formData, uid: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Owner" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u: any) => (
                    <SelectItem key={u.uid} value={u.uid}>
                      {u.email} ({u.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service Title</Label>
              <Input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Fullstack Web Development" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description (Markdown supported)</Label>
            <div className="min-h-[200px] rounded-xl border border-zinc-200 overflow-hidden">
              <MarkdownEditor 
                value={formData.description_md} 
                onChange={(v) => setFormData({ ...formData, description_md: v })} 
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Price (THB)</Label>
              <Input type="number" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label>Images (Max 5)</Label>
              <div className="flex flex-wrap gap-2">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative h-16 w-16 rounded-lg overflow-hidden border border-zinc-200">
                    <img src={img} className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setFormData({ ...formData, images: formData.images.filter((_, idx) => idx !== i) })} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {formData.images.length < 5 && (
                  <button type="button" onClick={() => inputRef.current?.click()} className="h-16 w-16 rounded-lg border-2 border-dashed border-zinc-200 flex items-center justify-center text-zinc-400 hover:border-primary hover:text-primary transition-all">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  </button>
                )}
              </div>
              <input type="file" ref={inputRef} className="hidden" accept="image/*" multiple onChange={handleFileUpload} />
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-zinc-100">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editingService ? "Update Service" : "Create Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
