import type { Metadata } from "next";
import TownCanvas from "@/components/town/TownCanvas";

export const metadata: Metadata = {
  title: "Tu pueblo · Pueblo Atómico",
};

export default function TownPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-900 p-8 text-center">
      <h1 className="text-3xl font-bold text-zinc-100">Tu pueblo</h1>
      <TownCanvas scale={3} />
      <p className="max-w-md text-sm text-zinc-400">
        Prototipo: cada edificio es un hábito y sube de nivel cuando lo cumples.
      </p>
    </main>
  );
}
