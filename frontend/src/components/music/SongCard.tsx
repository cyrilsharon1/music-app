import type { Song } from '../../features/music/musicTypes';

const covers = ['cover-amber', 'cover-blue', 'cover-lime', 'cover-pink', 'cover-lilac', 'cover-orange'];
const artistOf = (song: Song) => typeof song.artist === 'string' ? 'Independent artist' : song.artist?.name || 'Independent artist';

export function SongCard({ song, index, playing, onPlay, onDownload, admin = false }: { song: Song; index: number; playing: boolean; onPlay: () => void; onDownload: () => void; admin?: boolean }) {
  const cover = covers[index % covers.length];
  return <article className="song-card"><div className={`cover-art ${cover}`}><span className="cover-index">{String(index + 1).padStart(2, '0')}</span><span className="cover-motif">{['◒', '✳', '◉', '⌁', '✺', '◍'][index % 6]}</span>{!admin && <button className="play-button" onClick={onPlay} aria-label={`Play ${song.title}`}>{playing ? 'Ⅱ' : '▶'}</button>}<span className="cover-label">SANTAN / NEW MUSIC</span></div><div className="song-meta"><div className="song-title-line"><div><h3>{song.title}</h3><p>{artistOf(song)}</p></div>{!admin && <button className="more-button" onClick={onDownload} aria-label={`Download ${song.title}`}>↓</button>}</div><div className="song-foot"><span>{song.genre || 'New release'}</span><span>{song.streams.toLocaleString()} plays</span></div>{admin && <span className={song.status === 'suspended' ? 'status-badge suspended' : 'status-badge'}>{song.status}</span>}</div></article>;
}
