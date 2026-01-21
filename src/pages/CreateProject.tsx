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
import { useAuth } from "@/lib/auth";

const CreateProject = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [imageCount, setImageCount] = useState("");
  const [projectInCharge, setProjectInCharge] = useState("");
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [consentFiles, setConsentFiles] = useState<File[]>([]);

  const handlePiiTypeChange = (type: string, checked: boolean) => {
    setPiiTypes((prev) =>
      checked ? [...prev, type] : prev.filter((t) => t !== type)
    );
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

    // ✅ Backend-compatible payload
    const payload = {
      name: projectName.trim(),
      description: description.trim() || null,
      owner: projectInCharge || user?.email || "unknown",
      estimated_image_count: Number(imageCount) || 0,
      notes: notes.trim() || null,

      pii_face: piiTypes.includes("face"),
      pii_biometric: piiTypes.includes("biometric"),
      pii_document: piiTypes.includes("document"),
      pii_other: piiTypes.includes("other"),

      status: "active",
    };

    try {
      const response = await fetch("http://localhost:8000/api/v1/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Backend error:", error);
        toast({
          title: "Error",
          description: "Failed to create project",
          variant: "destructive",
        });
        return;
      }

      // upload consent files for testing only - requires future backend support
      if (consentFiles.length > 0) {
        const formData = new FormData();
        consentFiles.forEach((file) => {
          formData.append("files", file);
        });

        const uploadRes = await fetch(
          "http://localhost:8000/api/v1/uploads/consent-pdfs",
          {
            method: "POST",
            body: formData,
          }
        );

        if (!uploadRes.ok) {
          toast({
            title: "Warning",
            description: "Project created, but PDF upload failed",
            variant: "destructive",
          });
        }
      }

      toast({
        title: "Success",
        description: "Project created successfully",
      });

      navigate("/dashboard");
    } catch (err) {
      console.error("Network error:", err);
      toast({
        title: "Error",
        description: "Unable to reach backend server",
        variant: "destructive",
      });
    }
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
        {/* Basic Information */}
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
                  <RadioGroupItem value={m.name} />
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

        {/* Consent Mapping (future use) */}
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
