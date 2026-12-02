import { MetricCard, MetricRow } from "../components/common/MetricCard";
import { PageIntro } from "../components/common/PageIntro";
import { SongTable } from "../components/music/SongTable";
import type { Song } from "../features/music/musicTypes";

interface AdminStats {
  musicCount: number;
  userCount: number;
  musicianCount: number;
  totalStreams: number;
}

export function AdminSongsPage({
  songs,
  stats,
  onStatus,
  onDelete,
}: {
  songs: Song[];
  stats: AdminStats;
  onStatus: (song: Song) => void;
  onDelete: (song: Song) => void;
}) {
  return (
    <section className="page-section">
      <PageIntro
        eyebrow="ADMIN / CATALOG"
        title="Every track, in one place."
        description="Review songs across the platform, including tracks currently suspended from listening."
      />
      <MetricRow>
        <MetricCard label="TOTAL SONGS" value={stats.musicCount} />
        <MetricCard label="TOTAL STREAMS" value={stats.totalStreams} />
        <MetricCard label="MUSICIANS" value={stats.musicianCount} />
      </MetricRow>
      <SongTable
        songs={songs}
        onPlay={() => undefined}
        onDownload={() => undefined}
        admin
        onStatus={onStatus}
        onDelete={onDelete}
      />
    </section>
  );
}
