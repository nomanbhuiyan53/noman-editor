import React, { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Search,
  ChevronUp,
  ChevronDown,
  Replace,
  X,
  CaseSensitive,
} from 'lucide-react';
import type { SearchStorage } from '../extensions/CustomBlocks';

interface FindReplaceBarProps {
  editor: Editor;
  onClose: () => void;
}

export const FindReplaceBar: React.FC<FindReplaceBarProps> = ({ editor, onClose }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [, forceTick] = useState(0);

  useEffect(() => {
    inputRef.current?.focus();
    const onTransaction = () => forceTick((n) => n + 1);
    editor.on('transaction', onTransaction);
    return () => {
      editor.off('transaction', onTransaction);
      editor.commands.clearSearch();
    };
  }, [editor]);

  const storage = (editor.storage as unknown as { searchAndReplace?: SearchStorage })
    .searchAndReplace;
  const total = storage?.results.length ?? 0;
  const activeIdx = total > 0 ? (storage?.currentIndex ?? 0) + 1 : 0;

  const handleQueryChange = (value: string) => {
    setQuery(value);
    editor.commands.setSearchTerm(value);
  };

  const handleReplaceChange = (value: string) => {
    setReplacement(value);
    editor.commands.setReplaceTerm(value);
  };

  const toggleCase = () => {
    const next = !caseSensitive;
    setCaseSensitive(next);
    editor.commands.setCaseSensitive(next);
  };

  return (
    <div
      className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-[#F7F8FA] px-4 py-2 dark:border-[#232B3D] dark:bg-[#171E2E]"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        {/* Find input */}
        <div className="flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1 dark:border-[#232B3D] dark:bg-[#121723]">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (e.shiftKey) {
                  editor.commands.prevSearchResult();
                } else {
                  editor.commands.nextSearchResult();
                }
              }
            }}
            placeholder="Find in document..."
            className="w-40 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
          />
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {activeIdx}/{total}
          </span>
        </div>

        {/* Case sensitive + Prev/Next */}
        <button
          type="button"
          onClick={toggleCase}
          title="Match case"
          className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs transition-colors ${
            caseSensitive
              ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400'
              : 'border-[#E4E7EC] bg-white text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-300'
          }`}
        >
          <CaseSensitive className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center rounded-lg border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
          <button
            type="button"
            disabled={total === 0}
            onClick={() => editor.commands.prevSearchResult()}
            title="Previous match (Shift+Enter)"
            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:text-white"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => editor.commands.nextSearchResult()}
            title="Next match (Enter)"
            className="flex h-7 w-7 items-center justify-center border-l border-[#E4E7EC] text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:border-[#232B3D] dark:text-slate-300 dark:hover:text-white"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Replace input + actions */}
        {editor.isEditable && (
          <>
            <div className="flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1 dark:border-[#232B3D] dark:bg-[#121723]">
              <Replace className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={replacement}
                onChange={(e) => handleReplaceChange(e.target.value)}
                placeholder="Replace with..."
                className="w-36 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              disabled={total === 0}
              onClick={() => editor.commands.replaceCurrent()}
              className="h-7 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Replace
            </button>
            <button
              type="button"
              disabled={total === 0}
              onClick={() => editor.commands.replaceAll()}
              className="h-7 rounded-lg bg-[#2563EB] px-2.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap"
            >
              Replace All
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close find and replace"
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
