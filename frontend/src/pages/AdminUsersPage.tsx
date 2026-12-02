import { MetricCard, MetricRow } from '../components/common/MetricCard';
import { PageIntro } from '../components/common/PageIntro';
import type { Account, Role } from '../features/auth/authTypes';

interface AdminStats { musicCount: number; userCount: number; musicianCount: number; totalStreams: number }

const idOf = (account: Account) => account.id || account._id || '';
const initialsOf = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

export function AdminUsersPage({ users, stats, onRole, onStatus, onDelete }: { users: Account[]; stats: AdminStats; onRole: (user: Account, role: Role) => void; onStatus: (user: Account) => void; onDelete: (user: Account) => void }) {
  return <section className="page-section"><PageIntro eyebrow="ADMIN / PEOPLE" title="The people behind the play." description="Manage account roles and access across the community." /><MetricRow><MetricCard label="TOTAL USERS" value={stats.userCount} /><MetricCard label="MUSICIANS" value={stats.musicianCount} /><MetricCard label="CATALOG SIZE" value={stats.musicCount} /></MetricRow><div className="table-wrap"><table><thead><tr><th>ACCOUNT</th><th>ROLE</th><th>STATUS</th><th>JOINED</th><th /></tr></thead><tbody>{users.map((user) => <tr key={idOf(user)}><td><div className="table-title"><span className="avatar tiny">{initialsOf(user.name)}</span><span>{user.name}<small>{user.email}</small></span></div></td><td><select className="inline-select" value={user.role} onChange={(event) => onRole(user, event.target.value as Role)}><option value="user">User</option><option value="musician">Musician</option><option value="admin">Admin</option></select></td><td><button className={user.status === 'suspended' ? 'status-badge suspended' : 'status-badge'} onClick={() => onStatus(user)}>{user.status || 'active'}</button></td><td className="subtle">Member</td><td><button className="icon-action danger-text" aria-label={`Delete ${user.name}`} onClick={() => onDelete(user)}>×</button></td></tr>)}</tbody></table></div></section>;
}
