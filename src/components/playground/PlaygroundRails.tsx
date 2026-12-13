import React from 'react';
import {
  FileText,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import type {
  DocumentOutlineItem,
  EnabledToolsConfig,
  SampleImageAsset,
  ToolbarMode,
} from '../editor';

export interface PlaygroundConfig {
  toolbarMode: ToolbarMode;
  readOnly: boolean;
  enableSlashCommands: boolean;
  enableBubbleMenu: boolean;
  maxCharacters: number;
  placeholder: string;
  uploadLatencyMs: number;
  enabledTools: EnabledToolsConfig;
}

interface OutlineRailProps {
  outline: DocumentOutlineItem[];
  sampleGallery: SampleImageAsset[];
  onJumpToHeading: (pos: number) => void;
  onQuickInsertImage: (asset: SampleImageAsset) => void;
}

export const OutlineRail: React.FC<OutlineRailProps> = ({
  outline,
  sampleGallery,
  onJumpToHeading,
  onQuickInsertImage,
}) => {
  return (
    <aside className="no-print flex w-full flex-col gap-6 lg:w-60 lg:shrink-0">
      {/* Live Document Outline */}
      <section className="rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Document Outline
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {outline.length}
          </span>
        </div>

        {outline.length === 0 ? (
          <div className="py-4 text-center">
            <FileText className="mx-auto mb-1.5 h-5 w-5 text-slate-300 dark:text-slate-600" />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add headings (H1–H4) to generate a live outline.
            </p>
          </div>
        ) : (
          <nav aria-label="Document outline" className="space-y-1">
            {outline.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToHeading(item.pos)}
                style={{ paddingLeft: `${Math.min(3, Math.max(0, item.level - 1)) * 12 + 8}px` }}
                className="block w-full truncate rounded-lg py-1.5 pr-2 text-left text-xs text-slate-600 hover:bg-[#F7F8FA] hover:text-slate-950 transition-colors dark:text-slate-400 dark:hover:bg-[#171E2E] dark:hover:text-white"
                title={item.text}
              >
                <span className="mr-1.5 font-mono text-[10px] text-slate-400">
                  H{item.level}
                </span>
                {item.text}
              </button>
            ))}
          </nav>
        )}
      </section>

      {/* Quick Insert Local Sample Media */}
      <section className="rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Quick Media Insert
          </h2>
          <ImagePlus className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="space-y-2.5">
          {sampleGallery.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => onQuickInsertImage(asset)}
              className="group flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-[#F7F8FA] transition-colors dark:hover:bg-[#171E2E]"
            >
              <img
                src={asset.src}
                alt={asset.alt}
                referrerPolicy="no-referrer"
                className="h-10 w-12 shrink-0 rounded-md object-cover border border-[#E4E7EC] dark:border-[#232B3D]"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-slate-800 group-hover:text-[#2563EB] dark:text-slate-200 dark:group-hover:text-blue-400">
                  {asset.title}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Click to insert
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};

interface PropsConfiguratorRailProps {
  config: PlaygroundConfig;
  onChange: (next: PlaygroundConfig) => void;
  onResetProps: () => void;
}

const SwitchRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <label className="flex cursor-pointer items-start justify-between gap-3 py-1.5">
    <span className="min-w-0">
      <span className="block text-xs font-medium text-slate-800 dark:text-slate-200">
        {label}
      </span>
      {description && (
        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
          {description}
        </span>
      )}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  </label>
);

export const PropsConfiguratorRail: React.FC<PropsConfiguratorRailProps> = ({
  config,
  onChange,
  onResetProps,
}) => {
  const update = <K extends keyof PlaygroundConfig>(key: K, value: PlaygroundConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const toggleTool = (toolKey: keyof EnabledToolsConfig) => {
    onChange({
      ...config,
      enabledTools: {
        ...config.enabledTools,
        [toolKey]: !config.enabledTools[toolKey],
      },
    });
  };

  return (
    <aside className="no-print w-full lg:w-72 lg:shrink-0">
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="mb-4 flex items-center justify-between border-b border-[#E4E7EC] pb-3 dark:border-[#232B3D]">
          <div>
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Component Props
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Live playground controls
            </p>
          </div>
          <button
            type="button"
            onClick={onResetProps}
            title="Reset props to defaults"
            className="flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-500 hover:bg-[#F7F8FA] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#171E2E] dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          {/* Toolbar Density */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              toolbarMode
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1F3F7] p-1 dark:bg-[#171E2E]">
              {(['full', 'compact', 'minimal'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => update('toolbarMode', m)}
                  className={`rounded-md py-1 text-xs font-medium capitalize transition-colors ${
                    config.toolbarMode === m
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Core Behavior Switches */}
          <div className="divide-y divide-[#E4E7EC] border-y border-[#E4E7EC] py-1 dark:divide-[#232B3D] dark:border-[#232B3D]">
            <SwitchRow
              label="readOnly"
              description="Lock editing & hide toolbar"
              checked={config.readOnly}
              onChange={(v) => update('readOnly', v)}
            />
            <SwitchRow
              label="enableSlashCommands"
              description="Type / to insert any block"
              checked={config.enableSlashCommands}
              onChange={(v) => update('enableSlashCommands', v)}
            />
            <SwitchRow
              label="enableBubbleMenu"
              description="Floating inline formatting bar"
              checked={config.enableBubbleMenu}
              onChange={(v) => update('enableBubbleMenu', v)}
            />
          </div>

          {/* Character Limit */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              maxCharacters
            </label>
            <select
              value={config.maxCharacters}
              onChange={(e) => update('maxCharacters', Number(e.target.value))}
              className="h-8 w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
            >
              <option value={0}>Unlimited (0)</option>
              <option value={2000}>2,000 characters</option>
              <option value={5000}>5,000 characters</option>
              <option value={10000}>10,000 characters</option>
            </select>
          </div>

          {/* Simulated Async Upload Adapter */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              onImageUpload simulator
            </label>
            <select
              value={config.uploadLatencyMs}
              onChange={(e) => update('uploadLatencyMs', Number(e.target.value))}
              className="h-8 w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
            >
              <option value={0}>Instant local DataURL</option>
              <option value={650}>650 ms simulated cloud upload</option>
              <option value={1500}>1.5 s slow network upload</option>
            </select>
          </div>

          {/* Placeholder Input */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              placeholder
            </label>
            <input
              type="text"
              value={config.placeholder}
              onChange={(e) => update('placeholder', e.target.value)}
              className="h-8 w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
            />
          </div>

          {/* Granular Tool Groups */}
          <div className="border-t border-[#E4E7EC] pt-3 dark:border-[#232B3D]">
            <p className="mb-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              enabledTools
            </p>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
              {(
                [
                  ['images', 'Dynamic Images'],
                  ['tables', 'Tables'],
                  ['colors', 'Colors & Fill'],
                  ['codeBlocks', 'Code Blocks'],
                  ['embeds', 'Video Embeds'],
                  ['symbolsAndEmoji', 'Symbols/Emoji'],
                  ['findAndReplace', 'Find & Replace'],
                  ['fullscreen', 'Fullscreen'],
                ] as [keyof EnabledToolsConfig, string][]
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={config.enabledTools[key]}
                    onChange={() => toggleTool(key)}
                    className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                  />
                  <span className="truncate">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
