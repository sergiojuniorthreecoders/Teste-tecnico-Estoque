'use client';

import {useState, useEffect, useCallback, useMemo} from 'react';
import {Trash2, Shield, ShieldCheck, Search} from 'lucide-react';
import {userService} from '@/services/users';
import {User, Role} from '@/types';
import {useAuth} from '@/context/AuthContext';
import {Button} from '@/components/ui/Button';
import {Modal} from '@/components/ui/Modal';
import {clsx} from 'clsx';

type Toast = { message: string; type: 'success' | 'error' };

export default function UsersPage() {
    const {username: currentUser} = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [nameFilter, setNameFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [toast, setToast] = useState<Toast | null>(null);

    const showToast = useCallback((message: string, type: Toast['type']) => {
        setToast({message, type});
        setTimeout(() => setToast(null), 3500);
    }, []);

    const loadUsers = useCallback(async () => {
        setLoading(true);
        try {
            setUsers(await userService.list());
        } catch {
            showToast('Erro ao carregar usuários', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const stats = useMemo(() => ({
        total: users.length,
        admins: users.filter((u) => u.role === 'ADMIN').length,
        regular: users.filter((u) => u.role === 'USER').length,
    }), [users]);

    const filteredUsers = useMemo(() => {
        const q = nameFilter.trim().toLowerCase();
        if (!q) return users;
        return users.filter((u) => u.username.toLowerCase().includes(q));
    }, [users, nameFilter]);

    const handleRoleChange = useCallback(async (id: string, role: Role) => {
        setUpdatingId(id);
        try {
            const updated = await userService.updateRole(id, role);
            setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
            showToast('Permissão atualizada com sucesso', 'success');
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })
                ?.response?.data?.message ?? 'Erro ao atualizar permissão';
            showToast(msg, 'error');
        } finally {
            setUpdatingId(null);
        }
    }, [showToast]);

    const handleDeleteRequest = useCallback((id: string) => {
        setConfirmDeleteId(id);
    }, []);

    const handleDeleteCancel = useCallback(() => {
        setConfirmDeleteId(null);
    }, []);

    const handleDeleteConfirm = useCallback(async () => {
        if (!confirmDeleteId) return;
        setConfirmDeleteId(null);
        setDeletingId(confirmDeleteId);
        try {
            await userService.delete(confirmDeleteId);
            setUsers((prev) => prev.filter((u) => u.id !== confirmDeleteId));
            showToast('Usuário excluído', 'success');
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })
                ?.response?.data?.message ?? 'Erro ao excluir usuário';
            showToast(msg, 'error');
        } finally {
            setDeletingId(null);
        }
    }, [confirmDeleteId, showToast]);

    return (
        <div>
            {toast && (
                <div className={clsx(
                    'fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all',
                    toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                )}>
                    {toast.message}
                </div>
            )}

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Gerenciar Usuários</h1>
                </div>
            </div>

            <div className="relative mb-4 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"/>
                <input
                    type="text"
                    placeholder="Buscar por nome…"
                    value={nameFilter}
                    onChange={(e) => setNameFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 flex justify-center">
                        <svg className="animate-spin h-7 w-7 text-blue-500" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                    strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                        </svg>
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Usuário</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Permissão</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Criado
                                em
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Ações</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {filteredUsers.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-400">
                                    Nenhum usuário encontrado
                                </td>
                            </tr>
                        )}
                        {filteredUsers.map((user) => {
                            const isSelf = user.username === currentUser;
                            const isUpdating = updatingId === user.id;
                            const isDeleting = deletingId === user.id;

                            return (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-sm font-semibold flex-shrink-0">
                                                {user.username[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {user.username}
                                                    {isSelf &&
                                                        <span className="ml-2 text-xs text-gray-400">(você)</span>}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            {user.role === 'ADMIN'
                                                ? <ShieldCheck className="w-4 h-4 text-red-500 flex-shrink-0"/>
                                                : <Shield className="w-4 h-4 text-blue-400 flex-shrink-0"/>
                                            }
                                            <select
                                                value={user.role}
                                                disabled={isUpdating || isSelf}
                                                onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                                                className={clsx(
                                                    'text-sm rounded-lg border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors',
                                                    user.role === 'ADMIN'
                                                        ? 'border-red-200 bg-red-50 text-red-700'
                                                        : 'border-blue-200 bg-blue-50 text-blue-700',
                                                    (isUpdating || isSelf) && 'opacity-50 cursor-not-allowed'
                                                )}
                                            >
                                                <option value="USER">Usuário</option>
                                                <option value="ADMIN">Admin</option>
                                            </select>
                                            {isUpdating && (
                                                <svg className="animate-spin h-4 w-4 text-blue-500" viewBox="0 0 24 24"
                                                     fill="none">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10"
                                                            stroke="currentColor" strokeWidth="4"/>
                                                    <path className="opacity-75" fill="currentColor"
                                                          d="M4 12a8 8 0 018-8v8H4z"/>
                                                </svg>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 text-gray-500 text-sm">
                                        {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            loading={isDeleting}
                                            disabled={isSelf}
                                            onClick={() => handleDeleteRequest(user.id)}
                                            title={isSelf ? 'Você não pode excluir sua própria conta' : 'Excluir usuário'}
                                        >
                                            <Trash2 className="w-3.5 h-3.5"/>
                                        </Button>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                )}
            </div>
        <Modal
            open={confirmDeleteId !== null}
            onClose={handleDeleteCancel}
            title="Excluir usuário"
            description={
                confirmDeleteId
                    ? `"${users.find((u) => u.id === confirmDeleteId)?.username}" será removido permanentemente.`
                    : undefined
            }
            size="sm"
        >
            <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={handleDeleteCancel}>
                    Cancelar
                </Button>
                <Button variant="danger" onClick={handleDeleteConfirm}>
                    Excluir
                </Button>
            </div>
        </Modal>
        </div>
    );
}
