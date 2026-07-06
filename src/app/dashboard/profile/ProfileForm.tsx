"use client";

import { useRef, useState, type FormEvent } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

type Profile = {
  headline?: string;
  yearsExperience?: number;
  skills?: string[];
  rawCvText?: string;
};

export function ProfileForm({ initialProfile }: { initialProfile: Profile }) {
  const [headline, setHeadline] = useState(initialProfile.headline ?? "");
  const [yearsExperience, setYearsExperience] = useState(initialProfile.yearsExperience ?? 0);
  const [skills, setSkills] = useState<string[]>(initialProfile.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function addSkill() {
    const value = skillInput.trim().toLowerCase();
    if (value && !skills.includes(value)) {
      setSkills((prev) => [...prev, value]);
    }
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setSkills((prev) => prev.filter((s) => s !== skill));
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline, yearsExperience, skills }),
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  }

  async function handleUpload(event: FormEvent) {
    event.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadMessage(null);
    const formData = new FormData();
    formData.append("cv", file);

    const res = await fetch("/api/profile/cv", { method: "POST", body: formData });
    setUploading(false);

    if (!res.ok) {
      setUploadMessage("No se pudo procesar el PDF.");
      return;
    }

    const data = await res.json();
    setSkills(data.skills);
    setUploadMessage(`CV procesado: se detectaron ${data.skills.length} habilidades.`);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Subir CV (PDF)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="flex-1 text-sm"
            />
            <Button type="submit" size="sm" disabled={uploading}>
              <Upload size={14} /> {uploading ? "Procesando..." : "Procesar"}
            </Button>
          </form>
          {uploadMessage && <p className="mt-2 text-sm text-muted">{uploadMessage}</p>}
          <p className="mt-2 text-xs text-muted">
            Extraemos el texto del PDF y detectamos habilidades técnicas automáticamente para
            alimentar el matching con IA.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="headline">Titular profesional</Label>
              <Input
                id="headline"
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                placeholder="Frontend Developer con 3 años de experiencia"
              />
            </div>

            <div>
              <Label htmlFor="years">Años de experiencia</Label>
              <Input
                id="years"
                type="number"
                min={0}
                value={yearsExperience}
                onChange={(event) => setYearsExperience(Number(event.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="skill-input">Habilidades</Label>
              <div className="flex gap-2">
                <Input
                  id="skill-input"
                  value={skillInput}
                  onChange={(event) => setSkillInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="react, node.js, sql..."
                />
                <Button type="button" variant="secondary" onClick={addSkill}>
                  Añadir
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {skills.map((skill) => (
                  <Badge key={skill} className="gap-1">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)}>
                      <X size={12} />
                    </button>
                  </Badge>
                ))}
                {skills.length === 0 && (
                  <p className="text-xs text-muted">
                    Sin habilidades todavía. Añádelas a mano o sube tu CV arriba.
                  </p>
                )}
              </div>
            </div>

            {saved && <p className="text-sm text-emerald-600">Perfil guardado.</p>}

            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar perfil"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
