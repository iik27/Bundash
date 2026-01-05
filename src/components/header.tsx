import Link from "next/link";
import { Award } from "lucide-react";
import { MexicanBunIcon } from "./icons";
import { Button } from "./ui/button";

export default function Header() {
  return (
    <header className="py-4 px-6 border-b bg-card">
      <div className="container mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <MexicanBunIcon className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-headline font-bold text-accent">
            Baker Old: Kejar Roti!
            </h1>
        </div>
        <Link href="/leaderboard" passHref>
            <Button variant="ghost" size="icon" aria-label="Lihat Papan Peringkat">
                <Award className="w-6 h-6 text-primary" />
            </Button>
        </Link>
      </div>
    </header>
  );
}
