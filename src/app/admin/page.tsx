
'use client';

import { useState, useEffect } from 'react';
import { getAllScores, getAllFeedback, type Score, type Feedback } from '@/lib/firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home } from 'lucide-react';
import Header from '@/components/header';

export default function AdminPage() {
  const [scores, setScores] = useState<Score[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Data is fetched only on the client side from localStorage
    setScores(getAllScores());
    setFeedback(getAllFeedback());
    setLoading(false);
  }, []);

  if (loading) {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <Header />
            <main className="flex-1 container mx-auto p-4">
                <p>Loading data...</p>
            </main>
        </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
            <h1 className="font-headline text-4xl">Halaman Admin</h1>
            <Link href="/" passHref>
                <Button variant="outline">
                    <Home className="mr-2" />
                    Kembali ke Beranda
                </Button>
            </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Papan Peringkat Skor</CardTitle>
              <CardDescription>Semua skor yang dikirim oleh pemain.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Peringkat</TableHead>
                    <TableHead>Pemain</TableHead>
                    <TableHead className="text-right">Skor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scores.length > 0 ? scores.map((score, index) => (
                    <TableRow key={score.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{score.playerName}</TableCell>
                      <TableCell className="text-right font-bold">{score.score}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center">Belum ada skor.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Umpan Balik Rasa Roti</CardTitle>
              <CardDescription>Rasa favorit yang dipilih oleh pemain.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pemain</TableHead>
                    <TableHead>Rasa yang Dipilih</TableHead>
                    <TableHead>Waktu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedback.length > 0 ? feedback.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.playerName}</TableCell>
                      <TableCell className="font-medium">{item.flavor}</TableCell>
                      <TableCell>{new Date(item.createdAt).toLocaleString('id-ID')}</TableCell>
                    </TableRow>
                  )): (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center">Belum ada umpan balik.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
