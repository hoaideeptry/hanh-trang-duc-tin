import { useState, useEffect, FormEvent } from 'react';
import {
  UserPlus,
  Users,
  ShieldCheck,
  Lock,
  Search,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { adminApi } from '@/services/api';
import {
  TnttBranch,
  UserRole,
  AdminUserListItem,
  getRoleName,
  getBranchShortName,
} from '@/types';

export function UserManagerTab() {
  const { user } = useAuth();
  const { playClick, playCorrect, playWrong } = useSound();

  const isAdmin = Number(user?.role) === UserRole.Admin;

  const [usersList, setUsersList] = useState<AdminUserListItem[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Form thêm tài khoản
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newSaintName, setNewSaintName] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.GLV);
  const newBranch = TnttBranch.ThieuNhi;
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [createUserMsg, setCreateUserMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const loadUsers = async () => {
    if (!isAdmin) return;
    setIsLoadingUsers(true);
    try {
      const data = await adminApi.getUsers();
      setUsersList(data);
    } catch (err) {
      console.error('Lỗi tải danh sách tài khoản:', err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-2">
        <ShieldCheck className="w-10 h-10 text-amber-500 mx-auto" />
        <h3 className="font-title font-extrabold text-lg text-blue-950">
          Chức Năng Dành Riêng Cho Admin
        </h3>
        <p className="text-xs text-slate-500">
          Chỉ tài khoản có quyền Quản trị viên (Admin) mới có thể xem danh sách, thêm tài khoản và phân quyền.
        </p>
      </div>
    );
  }

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    playClick();
    setIsCreatingUser(true);
    setCreateUserMsg(null);

    try {
      await adminApi.createUser({
        username: newUsername.trim(),
        password: newPassword,
        saintName: newSaintName.trim(),
        fullName: newFullName.trim(),
        role: newRole,
        branch: newBranch,
      });
      playCorrect();
      setCreateUserMsg({
        type: 'ok',
        text: `Đã tạo tài khoản "${newUsername.trim()}" với quyền ${getRoleName(newRole)}!`,
      });
      setNewUsername('');
      setNewPassword('');
      setNewSaintName('');
      setNewFullName('');
      setNewRole(UserRole.GLV);
      loadUsers();
    } catch (err: unknown) {
      playWrong();
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setCreateUserMsg({
          type: 'err',
          text: axErr.response?.data?.message || 'Không thể tạo tài khoản mới.',
        });
      } else {
        setCreateUserMsg({ type: 'err', text: 'Đã xảy ra lỗi khi tạo tài khoản.' });
      }
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleRoleChange = async (targetUser: AdminUserListItem, nextRole: number) => {
    playClick();
    try {
      await adminApi.updateUserRole(targetUser.id, nextRole);
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: nextRole } : u))
      );
      playCorrect();
    } catch (err) {
      console.error('Lỗi cập nhật quyền:', err);
      playWrong();
      alert('Không thể cập nhật quyền tài khoản.');
    }
  };

  const handleDeleteUser = async (targetUser: AdminUserListItem) => {
    if (targetUser.id === user?.id) return;
    if (!confirm(`Bạn có chắc muốn xóa tài khoản "${targetUser.username}"?`)) return;
    playClick();
    try {
      await adminApi.deleteUser(targetUser.id);
      setUsersList((prev) => prev.filter((u) => u.id !== targetUser.id));
    } catch (err) {
      console.error('Lỗi xóa tài khoản:', err);
      alert('Không thể xóa tài khoản.');
    }
  };

  const filteredUsers = usersList.filter((u) => {
    const kw = userSearch.trim().toLowerCase();
    const matchKw =
      !kw ||
      u.username.toLowerCase().includes(kw) ||
      u.fullName.toLowerCase().includes(kw) ||
      (u.saintName || '').toLowerCase().includes(kw);
    const matchRole = roleFilter === 'all' || String(u.role) === roleFilter;
    return matchKw && matchRole;
  });

  return (
    <div className="space-y-6">
      {/* 1. THÊM TÀI KHOẢN & PHÂN QUYỀN */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-title text-lg font-black text-blue-950">
              Thêm Tài Khoản Mới & Phân Quyền
            </h2>
            <p className="text-xs text-slate-500">
              Tạo tài khoản cho Giáo lý viên (GLV), Thiếu nhi hoặc Quản trị viên mới
            </p>
          </div>
        </div>

        {createUserMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              createUserMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {createUserMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            <span>{createUserMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tên đăng nhập <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={3}
              placeholder="glv_giuse"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mật khẩu <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                placeholder=">= 6 ký tự"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Tên Thánh</label>
            <input
              type="text"
              placeholder="Giuse, Maria..."
              value={newSaintName}
              onChange={(e) => setNewSaintName(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Họ và tên <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Nguyễn Văn A"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Quyền (Role)</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(Number(e.target.value))}
              className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
            >
              <option value={UserRole.GLV}>GLV</option>
              <option value={UserRole.ThieuNhi}>Thiếu nhi</option>
              <option value={UserRole.Admin}>Admin</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isCreatingUser}
              className="w-full py-2 px-3 btn-3d-blue text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isCreatingUser ? 'Đang tạo...' : 'Tạo Tài Khoản'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. DANH SÁCH TÀI KHOẢN ĐÃ ĐĂNG KÝ */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-800 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-title text-lg font-black text-blue-950">
                Danh Sách Tài Khoản Đã Đăng Ký
              </h2>
              <p className="text-xs text-slate-500">
                Tổng cộng <strong>{usersList.length}</strong> tài khoản trên hệ thống
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm tên, username..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium w-48"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700"
            >
              <option value="all">Tất cả vai trò</option>
              <option value={String(UserRole.Admin)}>Admin</option>
              <option value={String(UserRole.GLV)}>Giáo lý viên (GLV)</option>
              <option value={String(UserRole.ThieuNhi)}>Thiếu nhi</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-title font-bold">
                <th className="py-3 px-3">Tài Khoản</th>
                <th className="py-3 px-3">Tên Thánh & Họ Tên</th>
                <th className="py-3 px-3">Khối Giáo Lý</th>
                <th className="py-3 px-3 w-44">Quyền (Role)</th>
                <th className="py-3 px-3 w-16 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoadingUsers ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 font-bold">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">
                    Không tìm thấy tài khoản nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === user?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3 font-mono font-bold text-blue-950">
                        {u.username}
                        {isSelf && (
                          <span className="ml-2 px-1.5 py-0.5 text-[10px] bg-amber-100 text-amber-800 rounded-md font-sans">
                            Bạn
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-700">
                        {u.saintName ? `${u.saintName} ${u.fullName}` : u.fullName}
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-medium">
                        {getBranchShortName(u.branch)}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u, Number(e.target.value))}
                          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-blue-950 disabled:opacity-60"
                        >
                          <option value={UserRole.Admin}>Admin</option>
                          <option value={UserRole.GLV}>GLV</option>
                          <option value={UserRole.ThieuNhi}>Thiếu nhi</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleDeleteUser(u)}
                          title={
                            isSelf
                              ? 'Không thể tự xóa tài khoản đang đăng nhập'
                              : 'Xóa tài khoản'
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
