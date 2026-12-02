import { SongCard } from '../components/music/SongCard';
import { EmptyState } from '../components/common/EmptyState';
import type { Song } from '../features/music/musicTypes';

const covers = ['cover-amber', 'cover-blue', 'cover-lime', 'cover-pink', 'cover-lilac', 'cover-orange'];
const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

export function DiscoverPage({ songs, genres, genre, setGenre, activeSongId, onPlay, onDownload, admin = false }: { songs: Song[]; genres: string[]; genre: string; setGenre: (genre: string) => void; activeSongId?: string; onPlay: (song: Song) => void; onDownload: (song: Song) => void; admin?: boolean }) {
  return <div className="home-feed">
    <section className="welcome-section"><div><div className="eyebrow"><span className="live-dot" /> YOUR DAILY SOUNDTRACK</div><h1>{greeting()}</h1></div><div className="welcome-badge"><span>♫</span> New music, every day</div></section>
    <section className="quick-access" aria-label="Recently added songs">{songs.slice(0, 6).map((song, index) => <button className="quick-tile" key={song._id} onClick={() => onPlay(song)}><span className={`quick-cover ${covers[index % covers.length]}`}><span>{['◒', '✳', '◉', '⌁', '✺', '◍'][index % 6]}</span></span><span className="quick-title">{song.title}</span><span className="quick-play">▶</span></button>)}</section>
    <section className="feed-section"><div className="section-heading"><div><div className="eyebrow muted">SANTAN PICKS</div><h2>Made for you</h2><p className="section-subtitle">Tracks picked from the Santan catalog.</p></div><button className="view-all" onClick={() => setGenre('All music')}>Show all <span>↗</span></button></div>
      <div className="filter-row">{genres.map((item) => <button key={item} className={genre === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setGenre(item)}>{item}</button>)}</div>
      <div className="song-grid">{songs.length ? songs.map((song, index) => <SongCard key={song._id} song={song} index={index} playing={activeSongId === song._id} onPlay={() => onPlay(song)} onDownload={() => onDownload(song)} admin={admin} />) : <EmptyState title="No tracks found" detail="Try another search or check back soon for fresh releases." />}</div>
    </section>
  </div>;
}
