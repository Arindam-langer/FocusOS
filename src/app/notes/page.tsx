'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useNoteStore } from '@/store/useNoteStore';
import { Plus, Trash2, FileText, Download, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { TiptapEditor } from '@/components/Notes/TiptapEditor';
import { ConfirmModal } from '@/components/Core/ConfirmModal';
import { motion, AnimatePresence } from 'framer-motion';
import { snappySpring, panelVariants, fadeVariants, listItemVariants, floatingVariants } from '@/lib/motion';

export default function NotesPage() {
  const { status } = useSession();
  const {
    notes,
    activeNote,
    isLoading,
    isSaving,
    fetchNotes,
    fetchNote,
    createNote,
    updateNote,
    deleteNote,
  } = useNoteStore();

  const [isListCollapsed, setIsListCollapsed] = useState(false);
  const [localTitle, setLocalTitle] = useState('');
  const [localContent, setLocalContent] = useState('');
  const [syncId, setSyncId] = useState<string | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Fetch all notes on mount
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Sync local state when active note changes
  useEffect(() => {
    if (activeNote) {
      // eslint-disable-next-line
      setLocalTitle(activeNote.title || '');
      setLocalContent(activeNote.content || '');
      setSyncId(activeNote.id);
    } else {
      setLocalTitle('');
      setLocalContent('');
      setSyncId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNote?.id]);

  // Debounce save for content and title changes
  useEffect(() => {
    if (!activeNote) return;

    // Only update if changed
    if (localTitle === activeNote.title && localContent === activeNote.content) return;

    const handler = setTimeout(() => {
      updateNote(activeNote.id, { title: localTitle, content: localContent });
    }, 1000); // 1s debounce

    return () => clearTimeout(handler);
  }, [localTitle, localContent, activeNote, updateNote]);

  const handleCreate = async () => {
    try {
      const newId = await createNote();
      if (newId) {
        fetchNote(newId);
        setIsListCollapsed(false);
      }
    } catch (e) {
      if (e instanceof Error) {
        setAlertMessage(e.message);
      }
    }
  };

  const handleSelect = (id: string) => {
    if (activeNote?.id === id) return;
    fetchNote(id);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNoteToDelete(id);
  };

  const handleExport = () => {
    if (!activeNote) return;
    const blob = new Blob([localContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${localTitle || 'Untitled'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <ConfirmModal
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        onConfirm={() => setAlertMessage(null)}
        title="Notice"
        message={alertMessage || ''}
        confirmText="OK"
        isAlert={true}
      />
      <ConfirmModal
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete);
          }
        }}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmText="Delete"
      />
      <div className="flex-1 flex h-full overflow-hidden bg-[#050507]">
        {/* Sidebar - Note List */}
        <AnimatePresence initial={false}>
          {!isListCollapsed && (
            <motion.div
              key="note-list"
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-80 border-r border-[#27272a] flex flex-col h-full shrink-0"
            >
              <div className="p-4 border-b border-[#27272a] flex items-center justify-between">
                <h2 className="text-zinc-100 font-semibold flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-zinc-400" />
                  Notes
                </h2>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={handleCreate}
                    className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                    title="New Note"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsListCollapsed(true)}
                    className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                    title="Collapse Notes List"
                  >
                    <PanelLeftClose className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {isLoading && notes.length === 0 ? (
                  <div className="text-center text-zinc-500 text-sm mt-4">Loading notes...</div>
                ) : notes.length === 0 ? (
                  <div className="text-center text-zinc-500 text-sm mt-4">No notes yet.</div>
                ) : (
                  <AnimatePresence>
                    {notes.map((note) => (
                      <motion.div
                        key={note.id}
                        layout
                        variants={listItemVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        onClick={() => handleSelect(note.id)}
                        className={`group relative flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                          activeNote?.id === note.id
                            ? 'text-zinc-100'
                            : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-300'
                        }`}
                      >
                        {activeNote?.id === note.id && (
                          <motion.div
                            layoutId="note-active"
                            className="absolute inset-0 bg-zinc-800/80 rounded-lg -z-10"
                            transition={snappySpring}
                          />
                        )}
                        <div className="truncate flex-1 pr-2 relative z-10">
                          <div className="text-sm font-medium truncate">
                            {note.title || 'Untitled'}<span className="text-zinc-600 font-normal">.md</span>
                          </div>
                          <div className="text-xs text-zinc-500 mt-1">
                            {new Date(note.updated_at).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleDelete(note.id, e)}
                          className={`relative z-10 p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer ${
                            activeNote?.id === note.id ? 'opacity-100' : ''
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content - Editor */}
        <div className="flex-1 flex flex-col h-full bg-[#0a0a0c] relative">
          {status === 'unauthenticated' && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-center">
              <p className="text-xs text-amber-400 font-medium text-center">
                You are using a temporary local note. Please sign in to create multiple notes and save them securely for the next time.
              </p>
            </div>
          )}

          {/* Floating Expand Button when no note is active and list is collapsed */}
          <AnimatePresence>
            {isListCollapsed && !activeNote && (
              <motion.div
                key="expand-btn"
                variants={floatingVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute top-4 left-4 z-10"
              >
                <button
                  onClick={() => setIsListCollapsed(false)}
                  className="p-2 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors shadow-sm bg-[#050507] border border-[#27272a] cursor-pointer"
                  title="Expand Notes List"
                >
                  <PanelLeftOpen className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {activeNote ? (
              <motion.div
                key={activeNote.id}
                variants={fadeVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col flex-1 h-full"
              >
                {/* Editor Toolbar */}
                <div className="px-8 py-4 border-b border-[#27272a] flex items-center justify-between">
                  <div className="flex items-center space-x-3 w-1/2">
                    {isListCollapsed && (
                      <button
                        onClick={() => setIsListCollapsed(false)}
                        className="p-1.5 -ml-2 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors shrink-0 cursor-pointer"
                        title="Expand Notes List"
                      >
                        <PanelLeftOpen className="w-5 h-5" />
                      </button>
                    )}
                    <div className="flex items-center min-w-0 max-w-full">
                      <div className="relative flex items-center min-w-0">
                        <span className="invisible whitespace-pre text-xl font-semibold pointer-events-none overflow-hidden text-ellipsis">
                          {localTitle || 'Note Title'}
                        </span>
                        <input
                          type="text"
                          value={localTitle}
                          onChange={(e) => setLocalTitle(e.target.value)}
                          placeholder="Note Title"
                          className="absolute inset-0 w-full bg-transparent text-xl font-semibold text-zinc-100 border-none outline-none focus:ring-0 p-0 placeholder:text-zinc-600 min-w-0"
                        />
                      </div>
                      <span className="text-xl font-semibold text-zinc-600 shrink-0">.md</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {isSaving && <span className="text-xs text-zinc-500">Saving...</span>}
                    <button
                      onClick={handleExport}
                      className="flex items-center space-x-1 p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Export to Markdown (.md)"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Editor Area */}
                <div className="flex-1 overflow-y-auto p-8">
                  <div className="max-w-3xl mx-auto h-full w-full">
                    {syncId === activeNote.id && (
                      <TiptapEditor
                        key={activeNote.id}
                        content={localContent}
                        onChange={setLocalContent}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                variants={fadeVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-4"
              >
                <FileText className="w-12 h-12 text-zinc-800" />
                <p>Select a note or create a new one</p>
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 bg-zinc-100 text-zinc-900 rounded-lg hover:bg-white transition-colors font-medium text-sm flex items-center cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Note
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
