import React, { useState } from 'react';
import { MessageSquare, Heart, Share2, Plus, Search, Tag, Send, Sparkles } from 'lucide-react';
import { initialForumPosts } from '../data/vietphucData';
import { ForumPost, Language } from '../types';

interface CommunityForumProps {
  lang: Language;
}

export const CommunityForum: React.FC<CommunityForumProps> = ({ lang }) => {
  const [posts, setPosts] = useState<ForumPost[]>(initialForumPosts);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewPostModal, setShowNewPostModal] = useState(false);

  // New Post Form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTag, setNewTag] = useState('Triều Nguyễn · Quy thức may');
  const [newAuthor, setNewAuthor] = useState('Bạn (Người yêu cổ phục)');

  // New Comment state per post
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const tags = [
    'all',
    'Triều Nguyễn · Quy thức may',
    'Làng nghề · Vải vóc',
    'Gen Z Remix · Ứng dụng',
    'Bảo tồn di sản',
  ];

  const handleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return { ...p, likes: p.likes + 1 };
        }
        return p;
      })
    );
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const currentComments = p.comments || [];
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [
              ...currentComments,
              {
                author: 'Bạn (Người yêu cổ phục)',
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
                content: text,
                timeAgo: 'Vừa xong',
              },
            ],
          };
        }
        return p;
      })
    );

    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: ForumPost = {
      id: `post_${Date.now()}`,
      author: newAuthor,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      title: newTitle,
      content: newContent,
      tag: newTag,
      likes: 1,
      commentsCount: 0,
      timeAgo: 'Vừa xong',
      comments: [],
    };

    setPosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
    setShowNewPostModal(false);
  };

  const filteredPosts = posts.filter((p) => {
    const matchTag = selectedTag === 'all' || p.tag.includes(selectedTag);
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q);

    return matchTag && matchSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 font-semibold mb-1">
            <MessageSquare className="w-4 h-4 text-amber-600" />
            <span>Cộng đồng & Trao đổi văn hóa</span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-stone-900">
            Diễn đàn Người yêu Việt phục
          </h2>
          <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-xl">
            Nơi chia sẻ kiến thức nghiên cứu, địa chỉ thợ may uy tín, kinh nghiệm chọn lụa tơ tằm và mẹo phối đồ truyền thống vào đời sống hiện đại.
          </p>
        </div>

        <button
          onClick={() => setShowNewPostModal(true)}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Đăng bài thảo luận mới</span>
        </button>
      </div>

      {copiedNotice && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-medium animate-in fade-in">
          {copiedNotice}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedTag === t
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {t === 'all' ? 'Tất cả chủ đề' : t}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm bài viết..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-900"
          />
        </div>
      </div>

      {/* Posts Stream */}
      <div className="space-y-4">
        {filteredPosts.map((post) => {
          const isCommentsOpen = expandedComments[post.id];
          return (
            <div key={post.id} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
              {/* Post Author Info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={post.avatar}
                    alt={post.author}
                    className="w-8 h-8 rounded-full object-cover border border-stone-200"
                  />
                  <div>
                    <span className="font-semibold text-xs text-stone-900 block">{post.author}</span>
                    <span className="text-[11px] text-stone-400">{post.timeAgo}</span>
                  </div>
                </div>

                <span className="text-[11px] font-medium text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {post.tag}
                </span>
              </div>

              {/* Post Content */}
              <div>
                <h3 className="font-serif font-bold text-base text-stone-900">{post.title}</h3>
                <p className="text-xs text-stone-700 mt-1.5 leading-relaxed whitespace-pre-line font-sans">
                  {post.content}
                </p>
              </div>

              {/* Post Actions */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-1.5 hover:text-rose-600 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    <span>{post.likes} Yêu thích</span>
                  </button>

                  <button
                    onClick={() =>
                      setExpandedComments((prev) => ({
                        ...prev,
                        [post.id]: !prev[post.id],
                      }))
                    }
                    className="flex items-center gap-1.5 hover:text-stone-900 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.commentsCount} Bình luận</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard?.writeText?.(window.location.href);
                    setCopiedNotice('Đã sao chép liên kết bài viết!');
                    setTimeout(() => setCopiedNotice(null), 2500);
                  }}
                  className="flex items-center gap-1 hover:text-stone-900 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Chia sẻ</span>
                </button>
              </div>

              {/* Comments Section */}
              {isCommentsOpen && (
                <div className="pt-3 border-t border-stone-100 space-y-2.5 animate-in fade-in">
                  {post.comments && post.comments.length > 0 && (
                    <div className="space-y-2 bg-stone-50 p-3 rounded-xl border border-stone-200">
                      {post.comments.map((c, i) => (
                        <div key={i} className="text-xs space-y-0.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-stone-800">{c.author}</span>
                            <span className="text-stone-400">{c.timeAgo}</span>
                          </div>
                          <p className="text-stone-600">{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment(post.id);
                      }}
                      placeholder="Viết bình luận hoặc trao đổi..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-stone-200 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      className="p-1.5 rounded-lg bg-stone-900 text-white hover:bg-amber-600 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Create New Post */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Đăng Bài Thảo Luận Mới
              </h3>
              <button
                onClick={() => setShowNewPostModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Tiêu đề bài viết</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ví dụ: Cách chọn khăn xếp nam chuẩn kích thước đầu..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Chủ đề phân loại</label>
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="Triều Nguyễn · Quy thức may">Triều Nguyễn · Quy thức may</option>
                  <option value="Làng nghề · Vải vóc">Làng nghề · Vải vóc</option>
                  <option value="Gen Z Remix · Ứng dụng">Gen Z Remix · Ứng dụng</option>
                  <option value="Bảo tồn di sản">Bảo tồn di sản</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Nội dung chia sẻ</label>
                <textarea
                  required
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Chia sẻ quan điểm, hình ảnh, tài liệu hoặc câu hỏi thảo luận cùng cộng đồng..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowNewPostModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Đăng bài
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
