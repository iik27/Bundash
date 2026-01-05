import { MexicanBunIcon } from "./icons";

export default function Header() {
  return (
    <header className="py-4 px-6 border-b bg-card">
      <div className="container mx-auto flex items-center gap-3">
        <MexicanBunIcon className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-headline font-bold text-accent">
          Baker Old: Kejar Roti!
        </h1>
      </div>
    </header>
  );
}
