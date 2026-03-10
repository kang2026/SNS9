/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, Instagram, Twitter, Briefcase, ChevronRight, 
  Lock, LogOut, Save, Trash2, Plus, Image as ImageIcon,
  X, Edit2
} from "lucide-react";

const IconMap: Record<string, any> = {
  Globe, Instagram, Twitter, Briefcase
};

interface LinkItem {
  id: string;
  icon: string;
  label: string;
  href: string;
}

interface UpdateItem {
  id: string;
  image: string;
  category: string;
  title: string;
}

interface AppState {
  profile: {
    name: string;
    bio: string;
    image: string;
  };
  links: LinkItem[];
  updates: UpdateItem[];
}

const LinkButton: React.FC<{ 
  item: LinkItem; 
  isAdmin: boolean; 
  onDelete?: (id: string) => void;
  onEdit?: (item: LinkItem) => void;
}> = ({ item, isAdmin, onDelete, onEdit }) => {
  const Icon = IconMap[item.icon] || Globe;
  return (
    <div className="relative group mb-4">
      <motion.a
        href={isAdmin ? undefined : item.href}
        whileHover={isAdmin ? {} : { scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.8)" }}
        whileTap={isAdmin ? {} : { scale: 0.98 }}
        className="flex items-center w-full p-4 bg-white/40 backdrop-blur-md border border-white/20 rounded-2xl shadow-sm transition-all duration-300"
      >
        <div className="flex items-center justify-center w-10 h-10 bg-[#F7E48E]/40 rounded-xl mr-4 group-hover:bg-[#F7E48E]/60 transition-colors">
          <Icon className="w-5 h-5 text-[#8B6E30]" />
        </div>
        <span className="text-lg font-medium text-[#5D4B24] flex-1">{item.label}</span>
        {!isAdmin && <ChevronRight className="w-5 h-5 text-[#8B6E30]/40 group-hover:text-[#8B6E30] transition-colors" />}
      </motion.a>
      
      {isAdmin && (
        <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onEdit?.(item)}
            className="p-2 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => onDelete?.(item.id)}
            className="p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

const UpdateCard: React.FC<{ 
  item: UpdateItem; 
  isAdmin: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (item: UpdateItem) => void;
}> = ({ item, isAdmin, onDelete, onEdit }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="relative group flex flex-col"
  >
    <div className="relative aspect-square overflow-hidden rounded-3xl border-4 border-[#F7E48E]/30 shadow-md mb-3">
      <img
        src={item.image}
        alt={item.title}
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
      {isAdmin && (
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button 
            onClick={() => onEdit?.(item)}
            className="p-3 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600"
          >
            <ImageIcon size={18} />
          </button>
          <button 
            onClick={() => onDelete?.(item.id)}
            className="p-3 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}
    </div>
    <span className="text-[10px] font-bold tracking-widest text-[#8B6E30] uppercase mb-1 px-1">
      {item.category}
    </span>
    <h3 className="text-sm font-semibold text-[#5D4B24] px-1">{item.title}</h3>
  </motion.div>
);

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Edit Modals State
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [editingUpdate, setEditingUpdate] = useState<UpdateItem | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/state")
      .then(res => {
        if (!res.ok) throw new Error("서버 응답 오류");
        return res.json();
      })
      .then(data => setState(data))
      .catch(err => {
        console.error("Failed to fetch state:", err);
        setError("데이터를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      });
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "0930") {
      setIsAdmin(true);
      setShowLogin(false);
      setPassword("");
    } else {
      alert("비밀번호가 틀렸습니다.");
    }
  };

  const handleSave = async () => {
    if (!state) return;
    setIsSaving(true);
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "0930", state })
      });
      if (res.ok) {
        alert("성공적으로 저장되었습니다!");
      } else {
        alert("저장에 실패했습니다.");
      }
    } catch (err) {
      alert("오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteLink = (id: string) => {
    if (!state) return;
    setState({ ...state, links: state.links.filter(l => l.id !== id) });
  };

  const deleteUpdate = (id: string) => {
    if (!state) return;
    setState({ ...state, updates: state.updates.filter(u => u.id !== id) });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (error) return (
    <div className="min-h-screen bg-[#FDF9E1] flex flex-col items-center justify-center p-6 text-center">
      <div className="text-red-500 text-lg font-bold mb-4">{error}</div>
      <button 
        onClick={() => window.location.reload()}
        className="px-6 py-3 bg-[#F7E48E] text-[#8B6E30] rounded-full font-bold shadow-md hover:shadow-lg transition-shadow"
      >
        다시 시도
      </button>
    </div>
  );

  if (!state) return <div className="min-h-screen bg-[#FDF9E1] flex items-center justify-center">로딩 중...</div>;

  return (
    <div className="min-h-screen bg-[#FDF9E1] text-[#5D4B24] font-sans selection:bg-[#F7E48E] selection:text-[#8B6E30] pb-32">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-[#F7E48E]/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-20 w-96 h-96 bg-[#F7E48E]/10 rounded-full blur-3xl" />
      </div>

      <main className="relative max-w-md mx-auto px-6 pt-16">
        {/* Profile Section */}
        <section className="flex flex-col items-center text-center mb-12 relative group">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative mb-6"
          >
            <div className="w-32 h-32 rounded-full border-4 border-[#F7E48E] p-1 shadow-lg overflow-hidden">
              <img
                src={state.profile.image}
                alt={state.profile.name}
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center border-2 border-[#FDF9E1]">
              <span className="text-xl">🍌</span>
            </div>
            {isAdmin && (
              <button 
                onClick={() => setEditingProfile(true)}
                className="absolute -top-2 -right-2 p-2 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600"
              >
                <ImageIcon size={14} />
              </button>
            )}
          </motion.div>

          <motion.h1
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold mb-3 tracking-tight"
          >
            {state.profile.name}
          </motion.h1>

          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-[#8B6E30] leading-relaxed max-w-[280px]"
          >
            {state.profile.bio}
          </motion.p>
        </section>

        {/* Links Section */}
        <section className="mb-16">
          {state.links.map((link, index) => (
            <motion.div
              key={link.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
            >
              <LinkButton 
                item={link} 
                isAdmin={isAdmin} 
                onDelete={deleteLink}
                onEdit={setEditingLink}
              />
            </motion.div>
          ))}
          
          {isAdmin && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setEditingLink({ id: Math.random().toString(36).substr(2, 9), icon: "Globe", label: "새 링크", href: "https://" })}
              className="w-full p-4 border-2 border-dashed border-[#8B6E30]/30 rounded-2xl flex items-center justify-center gap-2 text-[#8B6E30] hover:bg-[#F7E48E]/10 transition-colors"
            >
              <Plus size={20} /> 새 링크 추가
            </motion.button>
          )}
        </section>

        {/* Latest Updates Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">최근 소식</h2>
            <button className="text-xs font-bold bg-[#F7E48E] text-[#8B6E30] px-4 py-2 rounded-full shadow-sm hover:shadow-md transition-shadow">
              모두 보기
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {state.updates.map((update) => (
              <UpdateCard 
                key={update.id} 
                item={update} 
                isAdmin={isAdmin} 
                onDelete={deleteUpdate}
                onEdit={setEditingUpdate}
              />
            ))}
            
            {isAdmin && (
              <button
                onClick={() => setEditingUpdate({ id: Math.random().toString(36).substr(2, 9), image: "https://picsum.photos/400", category: "새 카테고리", title: "새 소식" })}
                className="aspect-square border-2 border-dashed border-[#8B6E30]/30 rounded-3xl flex flex-col items-center justify-center gap-2 text-[#8B6E30] hover:bg-[#F7E48E]/10 transition-colors"
              >
                <Plus size={24} /> 새 소식 추가
              </button>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-20 text-center">
          <p className="text-[10px] uppercase tracking-widest text-[#8B6E30]/40 font-bold">
            © 2026 {state.profile.name} Studio • All Rights Reserved
          </p>
        </footer>
      </main>

      {/* Admin Controls */}
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-3 z-50">
        <AnimatePresence>
          {isAdmin && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full shadow-2xl hover:bg-green-700 transition-colors font-bold disabled:opacity-50"
            >
              <Save size={20} /> {isSaving ? "저장 중..." : "변경사항 저장"}
            </motion.button>
          )}
        </AnimatePresence>

        <button
          onClick={() => isAdmin ? setIsAdmin(false) : setShowLogin(true)}
          className={`p-4 rounded-full shadow-2xl transition-all duration-300 ${isAdmin ? 'bg-red-500 text-white' : 'bg-[#F7E48E] text-[#8B6E30]'}`}
        >
          {isAdmin ? <LogOut size={24} /> : <Lock size={24} />}
        </button>
      </div>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6 text-center">관리자 로그인</h2>
              <form onSubmit={handleLogin}>
                <input
                  type="password"
                  placeholder="비밀번호 (****)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-4 bg-gray-100 rounded-2xl mb-4 focus:outline-none focus:ring-2 focus:ring-[#F7E48E]"
                  autoFocus
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowLogin(false)}
                    className="flex-1 p-4 bg-gray-200 rounded-2xl font-bold"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 p-4 bg-[#F7E48E] text-[#8B6E30] rounded-2xl font-bold"
                  >
                    로그인
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Link Modal */}
      <AnimatePresence>
        {editingLink && (
          <motion.div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">링크 편집</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">라벨</label>
                  <input
                    value={editingLink.label}
                    onChange={e => setEditingLink({ ...editingLink, label: e.target.value })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">URL</label>
                  <input
                    value={editingLink.href}
                    onChange={e => setEditingLink({ ...editingLink, href: e.target.value })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">아이콘</label>
                  <select
                    value={editingLink.icon}
                    onChange={e => setEditingLink({ ...editingLink, icon: e.target.value })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  >
                    <option value="Globe">웹사이트</option>
                    <option value="Instagram">인스타그램</option>
                    <option value="Twitter">트위터</option>
                    <option value="Briefcase">링크드인</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setEditingLink(null)}
                  className="flex-1 p-3 bg-gray-200 rounded-xl font-bold"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    const exists = state.links.find(l => l.id === editingLink.id);
                    if (exists) {
                      setState({ ...state, links: state.links.map(l => l.id === editingLink.id ? editingLink : l) });
                    } else {
                      setState({ ...state, links: [...state.links, editingLink] });
                    }
                    setEditingLink(null);
                  }}
                  className="flex-1 p-3 bg-[#F7E48E] text-[#8B6E30] rounded-xl font-bold"
                >
                  확인
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Update Modal */}
      <AnimatePresence>
        {editingUpdate && (
          <motion.div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">소식 편집</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">이미지</label>
                  <div className="flex gap-2">
                    <input
                      value={editingUpdate.image}
                      onChange={e => setEditingUpdate({ ...editingUpdate, image: e.target.value })}
                      className="flex-1 p-3 bg-gray-100 rounded-xl"
                      placeholder="이미지 URL 입력"
                    />
                    <label className="cursor-pointer p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors">
                      <ImageIcon size={20} />
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, (url) => setEditingUpdate({ ...editingUpdate, image: url }))}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">카테고리</label>
                  <input
                    value={editingUpdate.category}
                    onChange={e => setEditingUpdate({ ...editingUpdate, category: e.target.value })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">제목</label>
                  <input
                    value={editingUpdate.title}
                    onChange={e => setEditingUpdate({ ...editingUpdate, title: e.target.value })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setEditingUpdate(null)}
                  className="flex-1 p-3 bg-gray-200 rounded-xl font-bold"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    const exists = state.updates.find(u => u.id === editingUpdate.id);
                    if (exists) {
                      setState({ ...state, updates: state.updates.map(u => u.id === editingUpdate.id ? editingUpdate : u) });
                    } else {
                      setState({ ...state, updates: [...state.updates, editingUpdate] });
                    }
                    setEditingUpdate(null);
                  }}
                  className="flex-1 p-3 bg-[#F7E48E] text-[#8B6E30] rounded-xl font-bold"
                >
                  확인
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {editingProfile && (
          <motion.div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">프로필 편집</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">이름</label>
                  <input
                    value={state.profile.name}
                    onChange={e => setState({ ...state, profile: { ...state.profile, name: e.target.value } })}
                    className="w-full p-3 bg-gray-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">소개</label>
                  <textarea
                    value={state.profile.bio}
                    onChange={e => setState({ ...state, profile: { ...state.profile, bio: e.target.value } })}
                    className="w-full p-3 bg-gray-100 rounded-xl h-24 resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">프로필 이미지</label>
                  <div className="flex gap-2">
                    <input
                      value={state.profile.image}
                      onChange={e => setState({ ...state, profile: { ...state.profile, image: e.target.value } })}
                      className="flex-1 p-3 bg-gray-100 rounded-xl"
                      placeholder="이미지 URL 입력"
                    />
                    <label className="cursor-pointer p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors">
                      <ImageIcon size={20} />
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, (url) => setState({ ...state, profile: { ...state.profile, image: url } }))}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setEditingProfile(false)}
                  className="flex-1 p-3 bg-[#F7E48E] text-[#8B6E30] rounded-xl font-bold"
                >
                  확인
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
