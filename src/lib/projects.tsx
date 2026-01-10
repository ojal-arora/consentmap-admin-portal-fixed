import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Project, Person, ImageFile, DataEntry, ProjectEvent } from "./types";
import { apiFetch } from "./backend";

interface ProjectsContextType {
  projects: Project[];
  loading: boolean;
  createProject: (data: Partial<Project>) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;

  // UI-only helpers (temporary, frontend-managed)
  addPerson: (
    projectId: string,
    person: Omit<Person, "id" | "timestamp">
  ) => void;
  addImage: (
    projectId: string,
    image: Omit<ImageFile, "id" | "timestamp">
  ) => void;
  addDataEntry: (
    projectId: string,
    entry: Omit<DataEntry, "id" | "timestamp">
  ) => void;
  addEvent: (
    projectId: string,
    event: Omit<ProjectEvent, "id" | "timestamp">
  ) => void;
  clearEvents: (projectId: string) => void;
  deletePerson: (projectId: string, personId: string) => void;
  deleteImage: (projectId: string, imageId: string) => void;
  deleteDataEntry: (projectId: string, entryId: string) => void;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(
  undefined
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ------------------------------------------------------------------
  // Load projects from BACKEND
  // ------------------------------------------------------------------
  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await apiFetch("/projects");
        setProjects(
          (res.data || []).map((p: any) => ({
            id: p.id,
            name: p.name || "Untitled Project",
            description: p.description || "",
            owner: p.owner || "unknown",
            estimatedImageCount: p.estimated_image_count || 0,
            status: p.status || "active",

            // CRITICAL DEFAULTS (prevent crashes)
            images: [],
            persons: [],
            dataEntries: [],
            events: [],

            createdAt: p.created_at
              ? new Date(p.created_at).getTime()
              : Date.now(),
            updatedAt: p.updated_at
              ? new Date(p.updated_at).getTime()
              : Date.now(),
          }))
        );
      } catch (err) {
        console.error("Failed to load projects:", err);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  // ------------------------------------------------------------------
  // Create project (BACKEND)
  // ------------------------------------------------------------------
  const createProject = async (data: Partial<Project>): Promise<Project> => {
    const res = await apiFetch("/projects", {
      method: "POST",
      body: JSON.stringify({
        status: data.status || "active",
      }),
    });

    const projectId = String(res.data.project_id);

    // Enrich backend project with UI-only fields
    const newProject: Project = {
      id: projectId,
      name: data.name || "Untitled Project",
      description: data.description,
      owner: data.owner || "unknown",
      estimatedImageCount: data.estimatedImageCount || 0,
      status: data.status || "active",
      images: [],
      persons: [],
      dataEntries: [],
      events: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setProjects((prev) => [...prev, newProject]);
    return newProject;
  };

  // ------------------------------------------------------------------
  // UI-only updates (TEMPORARY)
  // ------------------------------------------------------------------
  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...data, updatedAt: Date.now() } : p
      )
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const getProject = (id: string) => projects.find((p) => p.id === id);

  const addPerson = (
    projectId: string,
    person: Omit<Person, "id" | "timestamp">
  ) => {
    const newPerson: Person = {
      ...person,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, persons: [...p.persons, newPerson], updatedAt: Date.now() }
          : p
      )
    );
  };

  const addImage = (
    projectId: string,
    image: Omit<ImageFile, "id" | "timestamp">
  ) => {
    const newImage: ImageFile = {
      ...image,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, images: [...p.images, newImage], updatedAt: Date.now() }
          : p
      )
    );
  };

  const addDataEntry = (
    projectId: string,
    entry: Omit<DataEntry, "id" | "timestamp">
  ) => {
    const newEntry: DataEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              dataEntries: [...p.dataEntries, newEntry],
              updatedAt: Date.now(),
            }
          : p
      )
    );
  };

  const addEvent = (
    projectId: string,
    event: Omit<ProjectEvent, "id" | "timestamp">
  ) => {
    const newEvent: ProjectEvent = {
      ...event,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, events: [...p.events, newEvent] } : p
      )
    );
  };

  const clearEvents = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, events: [] } : p))
    );
  };

  const deletePerson = (projectId: string, personId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              persons: p.persons.filter((per) => per.id !== personId),
              updatedAt: Date.now(),
            }
          : p
      )
    );
  };

  const deleteImage = (projectId: string, imageId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              images: p.images.filter((img) => img.id !== imageId),
              updatedAt: Date.now(),
            }
          : p
      )
    );
  };

  const deleteDataEntry = (projectId: string, entryId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              dataEntries: p.dataEntries.filter((e) => e.id !== entryId),
              updatedAt: Date.now(),
            }
          : p
      )
    );
  };

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        loading,
        createProject,
        updateProject,
        deleteProject,
        getProject,
        addPerson,
        addImage,
        addDataEntry,
        addEvent,
        clearEvents,
        deletePerson,
        deleteImage,
        deleteDataEntry,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return context;
}
