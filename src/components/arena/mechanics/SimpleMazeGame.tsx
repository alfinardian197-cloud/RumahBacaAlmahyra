import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { POSITIVE_PRAISE_PHRASES, type ArenaDifficulty } from '../../../utils/arenaEngine';
import { playHintSound, playSuccessSound, playTapSound } from '../../../utils/earlyLearningAudio';
import type { ArenaGameFinishPayload } from '../ArenaGameShell';

interface SimpleMazeGameProps {
  difficulty: ArenaDifficulty;
  muted: boolean;
  onMascotSpeak: (msg: string, mood?: 'sapa' | 'pujian' | 'petunjuk' | 'semangat') => void;
  onFinish: (payload: ArenaGameFinishPayload) => void;
}

// 0 = path, 1 = wall/bush
const MAZE_MAPS: Record<ArenaDifficulty, { grid: number[][]; start: [number, number]; goal: [number, number]; hero: string; target: string; story: string }> = {
  mudah: {
    hero: '🐰',
    target: '🥕',
    story: 'Bantu Kelinci menemukan Wortel manis!',
    start: [0, 0],
    goal: [3, 3],
    grid: [
      [0, 0, 1, 0],
      [1, 0, 0, 0],
      [0, 0, 1, 0],
      [0, 1, 0, 0],
    ],
  },
  sedang: {
    hero: '🐝',
    target: '🌻',
    story: 'Bantu Lebah terbang menuju Bunga Matahari!',
    start: [0, 0],
    goal: [4, 4],
    grid: [
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0],
    ],
  },
  sulit: {
    hero: '🐢',
    target: '🌊',
    story: 'Bantu Penyu kecil menuju Lautan Biru!',
    start: [0, 0],
    goal: [5, 5],
    grid: [
      [0, 0, 1, 0, 0, 0],
      [1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1],
      [1, 1, 0, 1, 0, 0],
    ],
  },
};

export function SimpleMazeGame({
  difficulty,
  muted,
  onMascotSpeak,
  onFinish,
}: SimpleMazeGameProps) {
  const maze = useMemo(() => MAZE_MAPS[difficulty], [difficulty]);
  const [pos, setPos] = useState<[number, number]>(maze.start);
  const [steps, setSteps] = useState(0);
  const [done, setDone] = useState(false);

  const tryMove = useCallback(
    (dr: number, dc: number) => {
      if (done) return;
      const nr = pos[0] + dr;
      const nc = pos[1] + dc;
      const rows = maze.grid.length;
      const cols = maze.grid[0].length;

      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || maze.grid[nr][nc] === 1) {
        playHintSound(muted);
        onMascotSpeak('Ups, ada semak hijau! Coba pilih jalan yang terbuka ya!', 'petunjuk');
        return;
      }

      playTapSound(muted);
      const nextSteps = steps + 1;
      setPos([nr, nc]);
      setSteps(nextSteps);

      if (nr === maze.goal[0] && nc === maze.goal[1]) {
        setDone(true);
        playSuccessSound(muted);
        onMascotSpeak(`${POSITIVE_PRAISE_PHRASES[0]} Hore! Kita sampai tujuan!`, 'pujian');
        const optimal = rows + cols - 2;
        const score = Math.max(7, 10 - Math.max(0, Math.floor((nextSteps - optimal) / 2)));
        window.setTimeout(() => {
          onFinish({
            score,
            maxScore: 10,
            summaryText: `Berhasil menuntun ${maze.hero} sampai ke ${maze.target} dalam ${nextSteps} langkah!`,
          });
        }, 650);
      }
    },
    [done, maze, muted, onFinish, onMascotSpeak, pos, steps],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        tryMove(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        tryMove(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tryMove]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#ECFDF5] px-4 py-3 border border-[#A7F3D0] dark:bg-[#132920] dark:border-[#245C3E]">
        <p className="font-display text-sm sm:text-base font-extrabold text-[#10281B] dark:text-[#EDF5F0]">
          {maze.hero} {maze.story} {maze.target}
        </p>
        <span className="font-mono-tabular text-xs font-extrabold text-[#087C3B] dark:text-[#6EE7B7]">
          Langkah: {steps}
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Interactive Grid */}
        <div className="md:col-span-7 flex justify-center">
          <div
            className="grid gap-1.5 rounded-3xl border-4 border-[#A7F3D0] bg-[#D1FAE5] p-3 shadow-inner dark:border-[#245C3E] dark:bg-[#0D2118]"
            style={{ gridTemplateColumns: `repeat(${maze.grid[0].length}, minmax(0, 1fr))` }}
          >
            {maze.grid.map((row, r) =>
              row.map((cell, c) => {
                const isHero = pos[0] === r && pos[1] === c;
                const isGoal = maze.goal[0] === r && maze.goal[1] === c;
                const isAdjacent = Math.abs(pos[0] - r) + Math.abs(pos[1] - c) === 1;
                const canStep = cell === 0 && isAdjacent;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={cell === 1}
                    onClick={() => {
                      if (canStep) tryMove(r - pos[0], c - pos[1]);
                    }}
                    aria-label={
                      isHero
                        ? 'Posisi saat ini'
                        : isGoal
                          ? 'Tujuan akhir labirin'
                          : cell === 1
                            ? 'Semak penghalang'
                            : canStep
                              ? `Langkah ke baris ${r + 1} kolom ${c + 1}`
                              : `Jalan baris ${r + 1} kolom ${c + 1}`
                    }
                    className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl text-2xl transition-all ${
                      cell === 1
                        ? 'bg-[#15803D] text-white cursor-not-allowed'
                        : isHero
                          ? 'bg-[#FFC51B] ring-4 ring-white shadow-md scale-105'
                          : isGoal
                            ? 'bg-[#FEF3C7] border-2 border-[#F59E0B] animate-pulse'
                            : canStep
                              ? 'bg-white border-2 border-[#087C3B] hover:bg-[#ECFDF5]'
                              : 'bg-[#FFFDF6] border border-[#BBF7D0]'
                    }`}
                  >
                    {cell === 1 ? '🌿' : isHero ? maze.hero : isGoal ? maze.target : ''}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* Kid-Friendly Big Directional Pad */}
        <div className="md:col-span-5 flex flex-col items-center gap-2.5">
          <p className="text-xs font-bold text-[#4A5D54] dark:text-[#A2BCB0] text-center">
            Tekan panah arah di bawah, tombol keyboard, atau ketuk kotak di sebelah {maze.hero}:
          </p>
          <button
            type="button"
            onClick={() => tryMove(-1, 0)}
            aria-label="Gerak ke Atas"
            className="flex h-14 w-16 items-center justify-center rounded-2xl bg-[#087C3B] text-white shadow-md hover:bg-[#06612D] active:scale-95"
          >
            <ArrowUp className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => tryMove(0, -1)}
              aria-label="Gerak ke Kiri"
              className="flex h-14 w-16 items-center justify-center rounded-2xl bg-[#087C3B] text-white shadow-md hover:bg-[#06612D] active:scale-95"
            >
              <ArrowLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => tryMove(1, 0)}
              aria-label="Gerak ke Bawah"
              className="flex h-14 w-16 items-center justify-center rounded-2xl bg-[#087C3B] text-white shadow-md hover:bg-[#06612D] active:scale-95"
            >
              <ArrowDown className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => tryMove(0, 1)}
              aria-label="Gerak ke Kanan"
              className="flex h-14 w-16 items-center justify-center rounded-2xl bg-[#087C3B] text-white shadow-md hover:bg-[#06612D] active:scale-95"
            >
              <ArrowRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
