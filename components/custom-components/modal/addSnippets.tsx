"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie"; // Diimport untuk mengambil token auth
import { useSWRConfig } from "swr";

export function DialogAddSnippet() {
  const { mutate } = useSWRConfig();

  // Integrasi State: Field disesuaikan dengan schema database snippet kamu
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    framework: "", // Ganti priority jadi framework
    language: "", // Ganti status jadi language
  });

  function resetForm() {
    setFormData({
      title: "",
      description: "",
      framework: "",
      language: "",
    });
  }

  function handleInputChanges({
    name,
    value,
  }: {
    name: string;
    value: string;
  }) {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }

  async function handleSubmit() {
    // Integrasi Validasi: Menyesuaikan properti payload snippet yang baru
    if (
      !formData.title ||
      !formData.description ||
      !formData.framework ||
      !formData.language
    ) {
      toast.warning("Please fill in all the fields", {
        position: "top-center",
      });
      return;
    }
    try {
      // Integrasi Endpoint: Diubah mengarah ke routing API Express Snippets kamu
      const response = await fetch(`${API_URL}/api/snippets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`, // Menyertakan token autentikasi
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        console.log(response);
        toast.success("Berhasil Menambahkan Snippet!", {
          position: "top-center",
        });
        resetForm();

        mutate(
          (key) => Array.isArray(key) && key[0] === `${API_URL}/api/snippets`,
          undefined,
          { revalidate: true },
        );
      } else {
        toast.error("Gagal menambahkan snippet dari database");
      }
    } catch (error) {
      toast.error("Failed to add snippet, Please try again!", {
        position: "top-center",
      });
    }
  }

  return (
    <Dialog>
      {/* Gunting tag form agar interaksi shadcn DialogClose tidak bentrok dengan submit browser */}
      <DialogTrigger asChild>
        <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white flex items-center justify-center gap-2 px-4 py-5 rounded-lg font-medium shadow-lg shadow-indigo-500/10 shrink-0">
          <Plus className="h-4 w-4" />
          <span className="text-sm">New Snippet</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Snippet</DialogTitle>
          <DialogDescription>
            Add your Snippet over here, Lorem ipsum dolor sit amet consectetur
            adipisicing elit. Est, facilis?.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <Label htmlFor="name-1">Snippet Title</Label>
            <Input
              name="title"
              placeholder="Auth JWT"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.title}
            />
          </Field>
          <Field>
            <Label htmlFor="username-1">Snippet Description</Label>
            <Input
              id="username-1"
              name="description"
              placeholder="Authentikasi JWT untuk backend"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.description}
            />
          </Field>

          {/* Sesuai instruksi: UI aslimu dibiarkan utuh, tinggal diisi saja nilainya */}
          <Field>
            <Label>Framework</Label>
            <Select
              value={formData.framework}
              onValueChange={(value) =>
                handleInputChanges({ name: "framework", value })
              }>
              <SelectTrigger className="w-45">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="React Native" className="text-emerald-400">
                    React Native
                  </SelectItem>
                  <SelectItem value="Express.js" className="text-yellow-400">
                    Express.js
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <Label>Language</Label>
            <Select
              value={formData.language}
              onValueChange={(value) =>
                handleInputChanges({ name: "language", value })
              }>
              <SelectTrigger className="w-45">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Typescript" className="text-emerald-400">
                    Typescript
                  </SelectItem>
                  <SelectItem value="Javascript" className="text-yellow-400">
                    Javascript
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button type="button" onClick={handleSubmit}>
              Save changes
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
