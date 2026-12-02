import { useState, type FormEvent } from 'react';
import { MetricCard, MetricRow } from '../components/common/MetricCard';
import { PageIntro } from '../components/common/PageIntro';
import type { Song } from '../features/music/musicTypes';
import { api } from '../services/apiClient';

const covers = ['cover-amber', 'cover-blue', 'cover-lime', 'cover-pink', 'cover-lilac', 'cover-orange'];

export function StudioPage({ songs, token, onUploaded, onPlay, onEdit, onDelete }: { songs: Song[]; token: string; onUploaded: () => Promise<void>; onPlay: (song: Song) => void; onEdit: (song: Song) => void; onDelete: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [album, setAlbum] = useState('');
  const [genre, setGenre] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) { setNote('Choose an audio file first.'); return; }
    setUploading(true);
    setNote('');
    try {
      const data = new FormData();
      data.append('title', title);
      data.append('album', album);
      data.append('genre', genre);
      data.append('audio', file);
      await api.upload(token, data);
      setTitle(''); setAlbum(''); setGenre(''); setFile(null);
      const input = document.getElementById('audio-file') as HTMLInputElement | null;
      if (input) input.value = '';
      setNote('Your track is live in the catalog.');
      await onUploaded();
    } catch (error) { setNote(error instanceof Error ? error.message : 'Upload failed.'); }
    finally { setUploading(false); }
  };

  return <section className="page-section"><PageIntro eyebrow="ARTIST TOOLS" title="Make room for your sound." description="Drop a new track, keep your catalog close, and see how listeners are finding you." /><MetricRow><MetricCard label="IN YOUR CATALOG" value={songs.length} /><MetricCard label="TOTAL PLAYS" value={songs.reduce((total, song) => total + song.streams, 0)} /><MetricCard label="STATUS" value="Active artist" /></MetricRow><div className="studio-layout"><form className="upload-panel" onSubmit={submit}><div className="panel-kicker">NEW RELEASE <span>01 / 01</span></div><h3>Upload a track</h3><label className="field-label">TRACK TITLE<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give it a name" /></label><div className="form-pair"><label className="field-label">ALBUM<input value={album} onChange={(event) => setAlbum(event.target.value)} placeholder="Optional" /></label><label className="field-label">GENRE<input value={genre} onChange={(event) => setGenre(event.target.value)} placeholder="e.g. Alté" /></label></div><label className="file-drop" htmlFor="audio-file"><span className="upload-symbol">↑</span><strong>{file?.name || 'Choose an audio file'}</strong><small>MP3, WAV, AAC · up to 25 MB</small><input id="audio-file" type="file" accept="audio/*" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>{note && <p className="form-note">{note}</p>}<button className="button button-dark submit-wide" disabled={uploading}>{uploading ? 'Uploading…' : 'Publish track'} <span>↗</span></button></form><div className="catalog-panel"><div className="panel-kicker">YOUR CATALOG <span>{String(songs.length).padStart(2, '0')} TRACKS</span></div>{songs.length ? songs.map((song, index) => <div className="catalog-row" key={song._id}><div className={`table-play ${covers[index % covers.length]}`}>♫</div><div className="catalog-song"><strong>{song.title}</strong><span>{song.genre || 'No genre'} · {song.streams.toLocaleString()} plays</span></div><button className="icon-action" onClick={() => onPlay(song)}>▶</button><button className="icon-action" onClick={() => onEdit(song)} aria-label={`Edit ${song.title}`}>✎</button><button className="icon-action danger-text" onClick={() => onDelete(song._id)} aria-label={`Delete ${song.title}`}>×</button></div>) : <div className="catalog-empty"><span>♫</span><strong>Your songs live here.</strong><p>Upload your first track to get started.</p></div>}</div></div></section>;
}
