import type { Album, Artist, Song } from '../features/music/musicTypes';
import { mediaUrl } from '../services/apiClient';
import { SongTable } from '../components/music/SongTable';
import { EmptyState } from '../components/common/EmptyState';

export function ArtistCatalogPage({ artist, songs, albums, stats, following, loading = false, error = '', onBack, onFollow, onPlay, onDownload }: { artist: Artist; songs: Song[]; albums: Album[]; stats: { songCount: number; albumCount: number; totalStreams: number }; following: boolean; loading?: boolean; error?: string; onBack: () => void; onFollow: () => void; onPlay: (song: Song, collection?: Song[]) => void; onDownload: (song: Song) => void }) {
  return <section className="page-section artist-profile-page">
    <button className="artist-back" onClick={onBack}>← All artists</button>
    <header className="artist-hero" style={artist.artistBannerUrl ? { backgroundImage: `linear-gradient(90deg, rgba(8, 11, 9, .95), rgba(8, 11, 9, .34)), url("${mediaUrl(artist.artistBannerUrl)}")` } : undefined}>
      {artist.artistImageUrl ? <img className="artist-hero-image" src={mediaUrl(artist.artistImageUrl)} alt="" /> : <div className="artist-hero-image artist-card-placeholder">{artist.name.slice(0, 1).toUpperCase()}</div>}
      <div className="artist-hero-copy"><span>ARTIST</span><h1>{artist.name}</h1><p>{artist.artistBio || 'Independent artist on Santan.'}</p><div className="artist-hero-stats"><span>{stats.songCount} songs</span><span>{stats.albumCount} albums</span><span>{stats.totalStreams.toLocaleString()} plays</span></div><button className="button button-dark" onClick={onFollow}>{following ? 'Following' : '＋ Follow'}</button></div>
    </header>
    {loading ? <p className="artist-loading">Loading {artist.name}’s catalog…</p> : error ? <EmptyState title="Artist catalog could not load" detail={error} /> : <>
      {albums.length > 0 && <section className="artist-catalog-section"><div className="section-heading"><div><span className="section-eyebrow">DISCOGRAPHY</span><h2>Albums</h2></div></div><div className="artist-album-grid">{albums.map((album) => <button className="artist-album-card" key={album._id} onClick={() => album.songs[0] && onPlay(album.songs[0], album.songs)}><img src={album.coverUrl ? mediaUrl(album.coverUrl) : ''} alt="" /><strong>{album.title}</strong><small>{album.songs.length} tracks</small></button>)}</div></section>}
      <section className="artist-catalog-section"><div className="section-heading"><div><span className="section-eyebrow">THE COMPLETE CATALOG</span><h2>Songs</h2></div>{songs.length > 0 && <button className="button button-dark" onClick={() => onPlay(songs[0], songs)}>▶ Play all</button>}</div>{songs.length ? <SongTable songs={songs} onPlay={(song) => onPlay(song, songs)} onDownload={onDownload} /> : <EmptyState title="No songs published yet" detail={`${artist.name} has no active songs in the catalog yet.`} />}</section>
    </>}
  </section>;
}
