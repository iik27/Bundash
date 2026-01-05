'use client';

import Leaderboard from '@/components/leaderboard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Header from '@/components/header';

export default function LeaderboardPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 container mx-auto p-4 flex flex-col items-center justify-center gap-8">
        <Leaderboard />
        <Link href="/" passHref>
          <Button variant="outline">Kembali ke Menu Utama</Button>
        </Link>
      </main>
    </div>
  );
}
