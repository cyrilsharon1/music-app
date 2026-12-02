import { MetricCard, MetricRow } from '../components/common/MetricCard';
import { PageIntro } from '../components/common/PageIntro';
import { SongTable } from '../components/music/SongTable';
import type { Song } from '../features/music/musicTypes';

export function StreamsPage({ songs, onPlay, onDownload, activeSongId }: { songs: Song[]; onPlay: (song: Song, collection?: Song[]) => void; onDownload: (song: Song) => void; activeSongId?: string }) {
  return <section className="page-section"><PageIntro eyebrow="YOUR LISTENING ROOM" title="Keep the good ones close." description="See what’s moving across the catalog and what people are listening to." /><MetricRow><MetricCard label="TOTAL STREAMS" value={songs.reduce((sum, song) => sum + song.streams, 0)} /><MetricCard label="TRACKS PLAYING" value={songs.length} /><MetricCard label="YOUR ACCOUNT" value="Active" /></MetricRow><SongTable songs={songs} onPlay={(song) => onPlay(song, songs)} onDownload={onDownload} activeSongId={activeSongId} /></section>;
}
