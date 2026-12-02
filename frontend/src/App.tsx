import { useEffect, useMemo, useState } from 'react';
import { AuthModal, type AuthForm } from './components/forms/AuthModal';
import { AdminSongsPage } from './pages/AdminSongsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { ProfilePage } from './pages/ProfilePage';
import { StreamsPage } from './pages/StreamsPage';
import { StudioPage } from './pages/StudioPage';
import { Sidebar, type View } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { PlayerBar } from './components/music/PlayerBar';
import { api, mediaUrl } from './services/apiClient';
import type { Account, Role, Session } from './features/auth/authTypes';
import type { Song } from './features/music/musicTypes';

interface AdminStats { musicCount: number; userCount: number; musicianCount: number; totalStreams: number }

const readSession = (): Session | null => {
  try { return JSON.parse(localStorage.getItem('santan-session') || 'null') as Session | null; }
  catch { return null; }
};

const idOf = (account: Account) => account.id || account._id || '';

function App() {
  const [session, setSession] = useState<Session | null>(readSession);
  const [songs, setSongs] = useState<Song[]>([]);
  const [users, setUsers] = useState<Account[]>([]);
  const [stats, setStats] = useState<AdminStats>({ musicCount: 0, userCount: 0, musicianCount: 0, totalStreams: 0 });
  const [view, setView] = useState<View>('discover');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All music');
  const [activeSong, setActiveSong] = useState<Song | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const token = session?.token;
  const role = session?.user.role;

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(''), 3500);
  };

  const loadCatalog = async () => {
    try { setSongs((await api.songs()).songs); }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not load music.'); }
  };

  const loadRoleData = async (current: Session, currentView: View) => {
    try {
      if (current.user.role === 'musician' && currentView === 'studio') setSongs((await api.mySongs(current.token)).songs);
      if (current.user.role === 'user' && currentView === 'streams') setSongs((await api.streams(current.token)).songs);
      if (current.user.role === 'musician' && currentView === 'streams') setSongs((await api.streams(current.token)).songs);
      if (current.user.role === 'admin' && (currentView === 'admin-songs' || currentView === 'admin-users')) {
        const [catalog, accounts, summary] = await Promise.all([api.adminSongs(current.token), api.adminUsers(current.token), api.adminStats(current.token)]);
        setSongs(catalog.songs);
        setUsers(accounts.users);
        setStats(summary);
      }
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not load account data.'); }
  };

  useEffect(() => { void loadCatalog(); }, []);
  useEffect(() => { if (session && view !== 'discover' && view !== 'profile') void loadRoleData(session, view); }, [session, view]);

  const genres = useMemo(() => ['All music', ...new Set(songs.map((song) => song.genre).filter((value): value is string => Boolean(value)))], [songs]);
  const visibleSongs = useMemo(() => songs.filter((song) => {
    const matchesText = `${song.title} ${typeof song.artist === 'string' ? '' : song.artist?.name || ''} ${song.genre || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesGenre = genre === 'All music' || song.genre?.toLowerCase() === genre.toLowerCase();
    return matchesText && matchesGenre;
  }), [songs, search, genre]);

  const playSong = async (song: Song) => {
    if (!session) { setAuthMode('login'); setAuthOpen(true); notify('Sign in to listen and count your stream.'); return; }
    if (session.user.role === 'admin') { notify('Admin accounts can manage the catalog but cannot stream songs.'); return; }
    try {
      const result = await api.stream(session.token, song._id);
      setActiveSong({ ...song, audioUrl: result.audioUrl, streams: result.streams });
      setSongs((list) => list.map((item) => item._id === song._id ? { ...item, streams: result.streams } : item));
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not start this track.'); }
  };

  const skipTrack = (direction: -1 | 1) => {
    if (songs.length < 2) return;
    const currentIndex = songs.findIndex((song) => song._id === activeSong?._id);
    const startIndex = currentIndex < 0 ? 0 : currentIndex;
    const nextIndex = (startIndex + direction + songs.length) % songs.length;
    void playSong(songs[nextIndex]);
  };

  const downloadSong = async (song: Song) => {
    if (!session) { setAuthOpen(true); return; }
    if (session.user.role === 'admin') { notify('Downloads are available to listener and musician accounts.'); return; }
    try {
      const response = await fetch(mediaUrl(`/api/user/songs/${song._id}/download`), { headers: { Authorization: `Bearer ${session.token}` } });
      if (!response.ok) throw new Error('Download failed.');
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = song.originalName || `${song.title}.mp3`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not download this track.'); }
  };

  const signOut = () => {
    localStorage.removeItem('santan-session');
    setSession(null);
    setActiveSong(null);
    setView('discover');
    void loadCatalog();
  };

  const submitAuth = async (form: AuthForm) => {
    setBusy(true);
    try {
      if (form.mode === 'register') {
        await api.register({ name: form.name, email: form.email, password: form.password, role: form.role });
        notify('Account created. You can sign in now.');
        setAuthMode('login');
      } else {
        const result = await api.login({ email: form.email, password: form.password });
        const nextSession = { token: result.token, user: { ...result.user, id: idOf(result.user) } };
        localStorage.setItem('santan-session', JSON.stringify(nextSession));
        setSession(nextSession);
        setAuthOpen(false);
        setView('discover');
        notify(`Welcome back, ${result.user.name}.`);
      }
    } catch (error) { notify(error instanceof Error ? error.message : 'Authentication failed.'); }
    finally { setBusy(false); }
  };

  const editMySong = async (song: Song) => {
    if (!token) return;
    const title = window.prompt('Song title', song.title);
    if (title === null) return;
    const album = window.prompt('Album', song.album || '') ?? (song.album || '');
    const songGenre = window.prompt('Genre', song.genre || '') ?? (song.genre || '');
    try {
      const result = await api.editSong(token, song._id, { title, album, genre: songGenre });
      setSongs((list) => list.map((item) => item._id === song._id ? result.song : item));
      notify('Song details updated.');
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not edit song.'); }
  };

  const updateSongStatus = async (song: Song) => {
    if (!token) return;
    const status = song.status === 'active' ? 'suspended' : 'active';
    try {
      await api.updateSongStatus(token, song._id, status);
      setSongs((list) => list.map((item) => item._id === song._id ? { ...item, status } : item));
      notify(`Song ${status}.`);
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not update song.'); }
  };

  const deleteAdminSong = async (song: Song) => {
    if (!token || !window.confirm(`Delete “${song.title}”?`)) return;
    try { await api.removeSong(token, song._id); setSongs((list) => list.filter((item) => item._id !== song._id)); notify('Song deleted.'); }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not delete song.'); }
  };

  const updateUserRole = async (user: Account, nextRole: Role) => {
    if (!token) return;
    try { await api.updateUser(token, idOf(user), { role: nextRole }); setUsers((list) => list.map((item) => idOf(item) === idOf(user) ? { ...item, role: nextRole } : item)); notify('Account role updated.'); }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not update role.'); }
  };

  const toggleUserStatus = async (user: Account) => {
    if (!token) return;
    const status = user.status === 'suspended' ? 'active' : 'suspended';
    try { await api.updateUser(token, idOf(user), { status }); setUsers((list) => list.map((item) => idOf(item) === idOf(user) ? { ...item, status } : item)); notify(`Account ${status}.`); }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not update account.'); }
  };

  const deleteUser = async (user: Account) => {
    if (!token || !window.confirm(`Delete ${user.name} and their catalog?`)) return;
    try { await api.removeUser(token, idOf(user)); setUsers((list) => list.filter((item) => idOf(item) !== idOf(user))); notify('Account deleted.'); }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not delete account.'); }
  };

  const saveProfile = async (details: { name?: string; email?: string; password?: string }) => {
    if (!session) return;
    try {
      const result = await api.updateProfile(session.token, details);
      const updated = { ...session, user: { ...session.user, ...result.user } };
      setSession(updated);
      localStorage.setItem('santan-session', JSON.stringify(updated));
      notify('Your account has been updated.');
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not update your account.'); }
  };

  const pageTitle: Record<View, string> = { discover: 'Home', streams: 'Your listening', studio: 'Your studio', 'admin-songs': 'Music library', 'admin-users': 'People', profile: 'Your profile' };
  const openAuth = (mode: 'login' | 'register') => { setAuthMode(mode); setAuthOpen(true); };

  return <div className="app-shell"><Sidebar role={role} view={view} onSearch={() => document.querySelector<HTMLInputElement>('.global-search')?.focus()} onNavigate={(nextView) => { setView(nextView); if (nextView === 'discover') void loadCatalog(); }} /><main className="main-area"><Topbar title={pageTitle[view]} user={session?.user} search={search} onSearch={setSearch} onLogin={() => openAuth('login')} onRegister={() => openAuth('register')} onProfile={() => setView('profile')} />
    {view === 'discover' && <DiscoverPage songs={visibleSongs} genres={genres} genre={genre} setGenre={setGenre} activeSongId={activeSong?._id} onPlay={playSong} onDownload={downloadSong} admin={role === 'admin'} />}
    {view === 'streams' && <StreamsPage songs={visibleSongs} onPlay={playSong} onDownload={downloadSong} activeSongId={activeSong?._id} />}
    {view === 'studio' && <StudioPage songs={songs} token={token || ''} onUploaded={() => session ? loadRoleData(session, 'studio') : Promise.resolve()} onPlay={playSong} onEdit={editMySong} onDelete={async (id) => { if (!token) return; try { await api.deleteMySong(token, id); setSongs((list) => list.filter((song) => song._id !== id)); notify('Song removed from your catalog.'); } catch (error) { notify(error instanceof Error ? error.message : 'Could not delete song.'); } }} />}
    {view === 'admin-songs' && <AdminSongsPage songs={visibleSongs} stats={stats} onStatus={updateSongStatus} onDelete={deleteAdminSong} />}
    {view === 'admin-users' && <AdminUsersPage users={users} stats={stats} onRole={updateUserRole} onStatus={toggleUserStatus} onDelete={deleteUser} />}
    {view === 'profile' && session && <ProfilePage session={session} onSave={saveProfile} onSignOut={signOut} />}
    <footer className="main-footer"><span>Santan <span className="footer-dot">●</span> Made for the way you listen.</span><span>INDEPENDENT MUSIC, ALWAYS.</span></footer>
  </main>
  {activeSong && <PlayerBar song={activeSong} onPrevious={() => skipTrack(-1)} onNext={() => skipTrack(1)} onClose={() => setActiveSong(null)} />}
  {message && <div className="toast">{message}</div>}
  {authOpen && <AuthModal mode={authMode} busy={busy} onClose={() => setAuthOpen(false)} onMode={setAuthMode} onSubmit={submitAuth} />}
  </div>;
}

export default App;
