import { SongCard } from '../components/music/SongCard';
import { EmptyState } from '../components/common/EmptyState';
import { AlbumCard } from '../components/music/AlbumCard';
import type { Album, Song } from '../features/music/musicTypes';

const covers = ['cover-amber', 'cover-blue', 'cover-lime', 'cover-pink', 'cover-lilac', 'cover-orange'];
const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

export function DiscoverPage({ songs, albums, genres, genre, setGenre, activeSongId, likedSongIds, onPlay, onDownload, onQueue, onLike, admin = false }: { songs: Song[]; albums: Album[]; genres: string[]; genre: string; setGenre: (genre: string) => void; activeSongId?: string; likedSongIds: string[]; onPlay: (song: Song, collection?: Song[]) => void; onDownload: (song: Song) => void; onQueue: (song: Song) => void; onLike: (song: Song) => void; admin?: boolean }) {
  return <div className="home-feed">
    <section className="welcome-section"><div><div className="eyebrow"><span className="live-dot" /> YOUR DAILY SOUNDTRACK</div><h1>{greeting()}</h1></div><div className="welcome-badge"><span>♫</span> New music, every day</div></section>
    <section className="quick-access" aria-label="Recently added songs">{songs.slice(0, 6).map((song, index) => <button className="quick-tile" key={song._id} onClick={() => onPlay(song, songs)}><span className={`quick-cover ${covers[index % covers.length]}`}><span>{['◒', '✳', '◉', '⌁', '✺', '◍'][index % 6]}</span></span><span className="quick-title">{song.title}</span><span className="quick-play">▶</span></button>)}</section>
    {albums.length > 0 && <section className="album-feed"><div className="section-heading"><div><div className="eyebrow muted">FULL RELEASES</div><h2>Albums to get into</h2><p className="section-subtitle">Complete projects from Santan artists.</p></div></div><div className="album-grid">{albums.map((album, index) => <AlbumCard key={album._id} album={album} index={index} onPlay={(selected) => { if (selected.songs[0]) onPlay(selected.songs[0], selected.songs); }} />)}</div></section>}
    <section className="feed-section"><div className="section-heading"><div><div className="eyebrow muted">SANTAN PICKS</div><h2>Made for you</h2><p className="section-subtitle">Tracks picked from the Santan catalog.</p></div><button className="view-all" onClick={() => setGenre('All music')}>Show all <span>↗</span></button></div>
      <div className="filter-row">{genres.map((item) => <button key={item} className={genre === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setGenre(item)}>{item}</button>)}</div>
      <div className="song-grid">{songs.length ? songs.map((song, index) => <SongCard key={song._id} song={song} index={index} playing={activeSongId === song._id} liked={likedSongIds.includes(song._id)} onPlay={() => onPlay(song, songs)} onDownload={() => onDownload(song)} onQueue={() => onQueue(song)} onLike={() => onLike(song)} admin={admin} />) : <EmptyState title="No tracks found" detail="Try another search or check back soon for fresh releases." />}</div>
    </section>
  </div>;
}
