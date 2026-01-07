
'use client';

import { useState, useEffect, useMemo } from 'react';
import { getAllScores, getAllFeedback, type Score, type Feedback } from '@/lib/local-storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home, ArrowDown, ArrowUp } from 'lucide-react';
import Header from '@/components/header';

type AggregatedFeedback = {
  flavor: string;
  count: number;
};

type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

export default function AdminPage() {
  const [allScores, setAllScores] = useState<Score[]>([]);
  const [aggregatedFeedback, setAggregatedFeedback] = useState<AggregatedFeedback[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [scoresPage, setScoresPage] = useState(1);
  const [feedbackPage, setFeedbackPage] = useState(1);
  
  // Sorting state
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');


  useEffect(() => {
    // Data is fetched only on the client side from localStorage
    setAllScores(getAllScores());
    
    // Process and aggregate feedback data
    const feedback = getAllFeedback();
    const counts: Record<string, number> = {};
    feedback.forEach(item => {
      counts[item.flavor] = (counts[item.flavor] || 0) + 1;
    });
    const aggregated = Object.entries(counts).map(([flavor, count]) => ({ flavor, count }));
    setAggregatedFeedback(aggregated);

    setLoading(false);
  }, []);

  // Memoized and sorted feedback
  const sortedFeedback = useMemo(() => {
    return [...aggregatedFeedback].sort((a, b) => {
      if (sortDirection === 'desc') {
        return b.count - a.count;
      }
      return a.count - b.count;
    });
  }, [aggregatedFeedback, sortDirection]);

  // Pagination logic
  const totalScorePages = Math.ceil(allScores.length / ITEMS_PER_PAGE);
  const paginatedScores = allScores.slice((scoresPage - 1) * ITEMS_PER_PAGE, scoresPage * ITEMS_PER_PAGE);

  const totalFeedbackPages = Math.ceil(sortedFeedback.length / ITEMS_PER_PAGE);
  const paginatedFeedback = sortedFeedback.slice((feedbackPage - 1) * ITEMS_PER_PAGE, feedbackPage * ITEMS_PER_PAGE);

  const toggleSortDirection = () => {
    setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc');
  };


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
                  {paginatedScores.length > 0 ? paginatedScores.map((score, index) => (
                    <TableRow key={score.id}>
                      <TableCell>{(scoresPage - 1) * ITEMS_PER_PAGE + index + 1}</TableCell>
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
              {totalScorePages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <Button variant="outline" onClick={() => setScoresPage(p => p - 1)} disabled={scoresPage === 1}>Sebelumnya</Button>
                    <span className="text-sm text-muted-foreground">Halaman {scoresPage} dari {totalScorePages}</span>
                    <Button variant="outline" onClick={() => setScoresPage(p => p + 1)} disabled={scoresPage === totalScorePages}>Selanjutnya</Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Umpan Balik Rasa Roti</CardTitle>
              <CardDescription>Akumulasi rasa favorit yang dipilih oleh pemain.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rasa yang Dipilih</TableHead>
                    <TableHead className="text-right cursor-pointer" onClick={toggleSortDirection}>
                        <div className="flex items-center justify-end gap-2">
                            Jumlah Peminat
                            {sortDirection === 'desc' ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
                        </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedFeedback.length > 0 ? paginatedFeedback.map((item) => (
                    <TableRow key={item.flavor}>
                      <TableCell className="font-medium">{item.flavor}</TableCell>
                      <TableCell className="text-right font-bold">{item.count}</TableCell>
                    </TableRow>
                  )): (
                    <TableRow>
                        <TableCell colSpan={2} className="text-center">Belum ada umpan balik.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
               {totalFeedbackPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <Button variant="outline" onClick={() => setFeedbackPage(p => p - 1)} disabled={feedbackPage === 1}>Sebelumnya</Button>
                    <span className="text-sm text-muted-foreground">Halaman {feedbackPage} dari {totalFeedbackPages}</span>
                    <Button variant="outline" onClick={() => setFeedbackPage(p => p + 1)} disabled={feedbackPage === totalFeedbackPages}>Selanjutnya</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
