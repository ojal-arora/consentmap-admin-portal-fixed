import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { FileUpload } from "@/components/ui/file-upload";

interface AddImagesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (images: { name: string; size: number }[]) => void;
}

export function AddImagesModal({
  open,
  onOpenChange,
  onSubmit,
}: AddImagesModalProps) {
  const [files, setFiles] = useState<File[]>([]);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!files.length) {
      toast({
        title: "Error",
        description: "Please select at least one image",
        variant: "destructive",
      });
      return;
    }

    const images = files.map((f) => ({ name: f.name, size: f.size }));

    onSubmit(images);

    // Reset
    setFiles([]);
    onOpenChange(false);

    toast({
      title: "Success",
      description: `${images.length} image(s) uploaded successfully`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Add Images</DialogTitle>
          <DialogDescription>
            Add one or more images to this project. Drag & drop files, or click
            to select.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <FileUpload onChange={setFiles} />

            {files.length > 0 && (
              <div className="mt-2 space-y-2">
                {files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 bg-muted/20 rounded"
                  >
                    <div className="truncate">
                      <p className="text-sm font-medium truncate">{f.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(f.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFiles([]);
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Upload Images</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
