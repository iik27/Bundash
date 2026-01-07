
"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function PlayerNameModal({
  initialName = "",
  onNameSubmit,
  onCancel,
}: {
  initialName?: string;
  onNameSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleSubmit = () => {
    // onNameSubmit handles both empty and non-empty names.
    onNameSubmit(name);
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Masukkan Nama Anda</DialogTitle>
          <DialogDescription>
            Nama ini akan ditampilkan di papan peringkat. Anda bisa melewati langkah ini.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
          <Label htmlFor="playerName" className="sr-only">Nama Pemain</Label>
          <Input
            id="playerName"
            placeholder="Nama Pemain (opsional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
        </div>
        <DialogFooter>
           <Button variant="outline" onClick={onCancel}>Lanjutkan Tanpa Nama</Button>
          <Button onClick={handleSubmit}>
            Main Sekarang
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
