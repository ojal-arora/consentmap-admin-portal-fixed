import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FileUpload } from "@/components/ui/file-upload";
import { toast } from "@/hooks/use-toast";
import { useProjects } from "@/lib/projects";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase"; // ✅ IMPORTANT

const CreateProject = () => {
  const navigate = useNavigate();
  const { createProject } = useProjects();
  const { user } = useAuth();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [imageCount, setImageCount] = useState("");
  const [projectInCharge, setProjectInCharge] = useState("");
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [consentFiles, setConsentFiles] = useState<File[]>([]);

  const handlePiiTypeChange = (type: string, checked: boolean) => {
    if (checked) {
      setPiiTypes((prev) => [...prev, type]);
    } else {
      setPiiTypes((prev) => prev.filter((t) => t !== type));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectName.trim()) {
      toast({
        title: "Error",
        description: "Project name is required",
        variant: "destructive",
      });
      return;
    }

    if (piiTypes.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one PII type",
        variant: "destructive",
      });
      return;
    }

    // 1️⃣ Insert into Supabase (REAL DATABASE)
    const { data, error } = await supabase
      .from("consents")
      .insert([
        {
          person_name: projectName.trim(),
          consent_type: piiTypes.join(", "),
        },
      ]);

    console.log("SUPABASE DATA:", data);
    console.log("SUPABASE ERROR:", error);

    if (error) {
      alert("DATABASE ERROR: " + error.message);
      return;
    }

    // 2️⃣ Add to local dashboard (UI)
    const newProject = createProject({
      name: projectName.trim(),
      description: description.trim() || notes.trim() || undefined,
      owner: user?.email || "unknown",
      estimatedImageCount: parseInt(imageCount) || 0,
      status: "active",
    });

    toast({
      title: "Success",
      description: "Project created and saved to database!",
    });

    navigate(`/project/${newProject.id}`);
  };

  const teamMembers = [
    { id: "john-doe", name: "John Doe" },
    { id: "jane-smith", name: "Jane Smith" },
    { id: "mike-johnson", name: "Mike Johnson" },
  ];

  const piiTypeOptions = [
    { id: "face", label: "Face" },
    { id: "biometric", label: "Biometric" },
    { id: "document", label: "Document" },
    { id: "other", label: "Other" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => navigate("/dashboard")}
        className="mb-6 gap-2 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Project</h1>
        <p className="text-muted-foreground mt-1">
          Set up a new privacy compliance project
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-card rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-6">Basic Information</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label>Project Name *</Label>
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            <div>
              <Label>Estimated Image Count</Label>
              <Input
                type="number"
                value={imageCount}
                onChange={(e) => setImageCount(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-6">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mt-6">
            <Label>Project In-charge</Label>
            <RadioGroup
              value={projectInCharge}
              onValueChange={setProjectInCharge}
              className="grid grid-cols-3 gap-3"
            >
              {teamMembers.map((m) => (
                <div key={m.id} className="flex items-center gap-2">
                  <RadioGroupItem value={m.id} />
                  <Label>{m.name}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="mt-6">
            <Label>PII Types *</Label>
            <div className="flex gap-6 flex-wrap">
              {piiTypeOptions.map((o) => (
                <div key={o.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={piiTypes.includes(o.id)}
                    onCheckedChange={(c) =>
                      handlePiiTypeChange(o.id, c as boolean)
                    }
                  />
                  <Label>{o.label}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-card rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-2">Consent Mapping</h2>
          <FileUpload onChange={setConsentFiles} />
        </div>

        <div className="flex gap-4">
          <Button type="submit" size="lg">
            Create Project
          </Button>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateProject;
