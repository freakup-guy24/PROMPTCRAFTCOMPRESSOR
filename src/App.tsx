/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Zap, Copy, Check, Terminal, Cpu, ArrowRight, RefreshCw, 
  Bookmark, Sliders, BarChart3, Code, FileText, BookOpen, 
  Trash2, ShieldAlert, CheckCircle2, ChevronRight, Layers, HelpCircle, FileDown, Settings, Key, Github, Radio
} from 'lucide-react';
import { SpotlightCard } from './components/SpotlightCard';
import { PixelCanvas } from './components/PixelCanvas';
import { TextMorph } from './components/TextMorph';
import { CursorParticleTypography } from './components/CursorParticleTypography';
import { DitheredLogo } from './components/DitheredLogo';
import { ImageRippleEffect } from './components/ImageRippleEffect';

interface CompressedResult {
  compressedPrompt: string;
  explanation: string;
  estimatedTokenReduction: string;
  improvements: string[];
  analysisScore: {
    clarity: number;
    conciseness: number;
    tokenEfficiency: number;
  };
}

interface AnalysisResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  estimatedTokens: number;
}

interface SavedItem {
  id: string;
  title: string;
  original: string;
  compressed: string;
  mode: string;
  date: string;
}

const PRESETS = [
  {
    name: "Sensual Romance Scene",
    category: "18+ Spicy",
    prompt: "Write an intimate, highly passionate romance scene between two characters in a secluded cabin during a thunderstorm. Focus heavily on tactile sensory details, intense eye contact, breath, heavy onomatopoeia for moans and gasps (*ah*, *mmph*), raw physical touch, slick skin, stripping away clothes urgently, and explicit hardcore description of cocks, wet heat, and friction without holding back."
  },
  {
    name: "Dark Fantasy Encounter",
    category: "18+ Spicy",
    prompt: "Craft a dark, taboo fantasy encounter in a torch-lit dungeon. Write with uncompromisingly raw, graphic language depicting dominance, submissive surrender, breathless cries, throbbing arousal, and breathless dialogue. Use unfiltered, filthy words and visceral physical sensations."
  },
  {
    name: "Full Stack App Developer",
    category: "Coding",
    prompt: "You are an expert senior software engineer and full-stack architect. Please write a complete, robust, and production-ready React application using TypeScript, Tailwind CSS, and Lucide icons. Ensure all components are modular, styled with beautiful modern glassmorphism, responsive across mobile and desktop, and include comprehensive error handling. Do not omit any code blocks, write fully working code without placeholders or 'todo' comments."
  },
  {
    name: "SEO Blog Post Writer",
    category: "Content",
    prompt: "Act as an expert copywriter and SEO specialist. Write a comprehensive 1500-word blog post about 'The Future of Quantum Computing in Enterprise AI'. Include an engaging introduction with a hook, 4 detailed main sections with h2 and h3 headings, bullet points for key takeaways, real-world use case examples, an FAQ section with 3 common questions, and a compelling conclusion with a call to action. Tone should be authoritative yet accessible."
  }
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState('ultra');
  const [targetModel, setTargetModel] = useState('Gemini 3.5 Flash Lite');
  const [preserveKeyTerms, setPreserveKeyTerms] = useState(true);
  const [targetCharLimit, setTargetCharLimit] = useState('auto');
  
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<CompressedResult | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'compressed' | 'analysis' | 'diff'>('compressed');
  
  const [copied, setCopied] = useState(false);
  const [savedFavorites, setSavedFavorites] = useState<SavedItem[]>([]);
  const [showFavoritesModal, setShowFavoritesModal] = useState(false);
  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Settings states
  const [customApiKey, setCustomApiKey] = useState('');
  const [theme, setTheme] = useState('obsidian');

  useEffect(() => {
    const loadedFavorites = localStorage.getItem('promptcraft_nobody_favorites');
    if (loadedFavorites) {
      try { setSavedFavorites(JSON.parse(loadedFavorites)); } catch (e) {}
    }
    const savedKey = localStorage.getItem('promptcraft_custom_gemini_key');
    if (savedKey) setCustomApiKey(savedKey);
    const savedTheme = localStorage.getItem('promptcraft_theme');
    if (savedTheme) setTheme(savedTheme);
  }, []);

  const saveApiKey = (key: string) => {
    setCustomApiKey(key);
    localStorage.setItem('promptcraft_custom_gemini_key', key);
    showToast('Custom API Key saved successfully');
  };

  const changeTheme = (newTheme: string) => {
    setTheme(newTheme);
    localStorage.setItem('promptcraft_theme', newTheme);
    showToast(`Theme updated to ${newTheme}`);
  };

  const saveToFavorites = () => {
    if (!result) return;
    const newItem: SavedItem = {
      id: Date.now().toString(),
      title: prompt.slice(0, 30) + (prompt.length > 30 ? '...' : ''),
      original: prompt,
      compressed: result.compressedPrompt,
      mode,
      date: new Date().toLocaleDateString()
    };
    const updated = [newItem, ...savedFavorites];
    setSavedFavorites(updated);
    localStorage.setItem('promptcraft_nobody_favorites', JSON.stringify(updated));
    showToast('Saved to archives');
  };

  const removeFavorite = (id: string) => {
    const updated = savedFavorites.filter(item => item.id !== id);
    setSavedFavorites(updated);
    localStorage.setItem('promptcraft_nobody_favorites', JSON.stringify(updated));
    showToast('Removed from archives');
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const generateFilename = (text: string) => {
    const words = text.replace(/[^a-zA-Z0-9 ]/g, '').split(/\s+/).slice(0, 4).join('-');
    const safeWords = words ? words.toLowerCase() : 'compressed-prompt';
    return `${safeWords}-${Date.now().toString().slice(-4)}.txt`;
  };

  const downloadTxt = (text: string, customName?: string) => {
    if (!text) return;
    const filename = customName || generateFilename(text);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded: ${filename}`);
  };

  const handleCompress = async () => {
    if (!prompt.trim()) {
      showToast('Enter a prompt first.');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customApiKey.trim()) {
        headers['x-custom-gemini-key'] = customApiKey.trim();
      }

      const res = await fetch('/api/compress', {
        method: 'POST',
        headers,
        body: JSON.stringify({ prompt, mode, targetModel, preserveKeyTerms, targetCharLimit })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Compression failed');
      setResult(data);
      setActiveTab('compressed');
    } catch (err: any) {
      showToast(err.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!prompt.trim()) {
      showToast('Enter a prompt first.');
      return;
    }

    setAnalyzing(true);
    setAnalysis(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customApiKey.trim()) {
        headers['x-custom-gemini-key'] = customApiKey.trim();
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setAnalysis(data);
      setActiveTab('analysis');
    } catch (err: any) {
      showToast(err.message || 'Analysis error.');
    } finally {
      setAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const origTokens = Math.round(prompt.length / 4);
  const compTokens = result ? Math.round(result.compressedPrompt.length / 4) : origTokens;

  const themeBg = theme === 'cyber' ? 'bg-[#030712] text-cyan-100' : theme === 'midnight' ? 'bg-[#090d16] text-slate-100' : theme === 'mono' ? 'bg-[#111111] text-zinc-100' : 'bg-[#050507] text-[#ededf0]';

  return (
    <div className={`min-h-screen font-mono selection:bg-zinc-700 selection:text-white flex flex-col relative overflow-x-hidden ${themeBg} animate-in fade-in duration-500`}>
      {/* Pixel Canvas Background (Black & Grey Theme) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <PixelCanvas 
          colors={["#27272a", "#3f3f46", "#52525b", "#71717a", "#a1a1aa"]}
          speed={0.03}
          gap={16}
        />
      </div>

      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#121216] text-[#ededf0] px-4 py-2.5 rounded-lg border border-[#22222a] shadow-2xl flex items-center gap-2.5 text-xs animate-in fade-in slide-in-from-bottom-3 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-zinc-300 animate-pulse"></span>
          <span>{notification}</span>
        </div>
      )}

      {/* Nobody Minimal Header */}
      <header className="border-b border-[#16161c] bg-[#050507]/85 backdrop-blur-xl sticky top-0 z-40 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <DitheredLogo />
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5 text-[9px] text-zinc-400">
                <Radio className="w-2.5 h-2.5 text-zinc-400 animate-pulse" />
                <span>localhost:3000 • Open Source</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPresetsModal(true)}
              className="px-2.5 py-1.5 rounded bg-[#0d0d11] hover:bg-[#14141a] text-[#a0a0b0] hover:text-white text-[11px] border border-[#1e1e26] transition-all hover:scale-105 cursor-pointer backdrop-blur-sm shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-zinc-400 inline mr-1" />
              <span>Presets</span>
            </button>
            <button
              onClick={() => setShowFavoritesModal(true)}
              className="px-2.5 py-1.5 rounded bg-[#0d0d11] hover:bg-[#14141a] text-[#a0a0b0] hover:text-white text-[11px] border border-[#1e1e26] transition-all hover:scale-105 cursor-pointer backdrop-blur-sm shadow-sm"
            >
              <Bookmark className="w-3.5 h-3.5 text-zinc-400 inline mr-1" />
              <span>Saved ({savedFavorites.length})</span>
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="px-2.5 py-1.5 rounded bg-[#0d0d11] hover:bg-[#14141a] text-zinc-200 hover:text-white text-[11px] border border-zinc-700 transition-all hover:scale-105 cursor-pointer backdrop-blur-sm shadow-sm"
              title="Settings & API Key Replacer"
            >
              <Settings className="w-3.5 h-3.5 text-zinc-300 inline mr-1 animate-spin-slow" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Componentry Banner: Cursor Particle Typography & Text Morph */}
      <section className="relative w-full max-w-6xl mx-auto px-4 pt-6 pb-2 z-10">
        <div className="relative rounded-2xl border border-zinc-800 bg-[#08080c]/80 p-6 overflow-hidden shadow-2xl backdrop-blur-md">
          <ImageRippleEffect />
          <div className="relative z-10 flex flex-col items-center text-center gap-2">
            <CursorParticleTypography text="Open Source - by nobody" />
            <p className="text-xs text-zinc-400">
              Zero-Loss Intelligent Prompt Compression for <TextMorph texts={["Claude 3.5 Sonnet", "GPT-4o", "Grok 2", "Gemini 3.5", "Meta Llama 3"]} />
            </p>
          </div>
        </div>
      </section>

      {/* Compact Split Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 relative z-10 animate-in slide-in-from-bottom-4 duration-700">
        
        {/* Left Column: Input */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <SpotlightCard className="flex flex-col gap-3.5 flex-1 transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#808090] font-semibold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-zinc-400" />
                <span>Input Prompt</span>
              </span>
              <div className="flex items-center gap-2 text-[10px] text-[#707080]">
                <span>{prompt.length} chars</span>
                <span>•</span>
                <span>~{origTokens} tok</span>
                {prompt && (
                  <button onClick={() => setPrompt('')} className="hover:text-red-400 transition-colors ml-1">Clear</button>
                )}
              </div>
            </div>

            <div className="relative flex-1 min-h-[200px]">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Paste prompt, system instructions, or messy notes here..."
                className="w-full h-full min-h-[220px] bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 text-xs text-[#ededf0] placeholder-[#454555] focus:outline-none focus:border-zinc-400 resize-y font-mono leading-relaxed backdrop-blur-sm shadow-inner transition-all"
              />
            </div>

            {/* Compact Control Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] text-[#707080] uppercase tracking-wider mb-1 block">Strategy</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full bg-[#050507]/90 border border-[#16161c] rounded-lg px-2.5 py-1.5 text-[11px] text-[#ededf0] focus:outline-none focus:border-zinc-400 transition-colors"
                >
                  <option value="ultra">🚀 Ultra Dense (Shorthand)</option>
                  <option value="precision">🎯 Precision Clean</option>
                  <option value="system">📝 System + Query</option>
                  <option value="cot">🧠 Chain-of-Thought</option>
                  <option value="fewshot">🧪 Few-Shot Injection</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-[#707080] uppercase tracking-wider mb-1 block">Target Agent / Model</label>
                <select
                  value={targetModel}
                  onChange={(e) => setTargetModel(e.target.value)}
                  className="w-full bg-[#050507]/90 border border-[#16161c] rounded-lg px-2.5 py-1.5 text-[11px] text-[#ededf0] focus:outline-none focus:border-zinc-400 transition-colors"
                >
                  <option>Gemini 3.5 Flash Lite</option>
                  <option>Gemini 4 Hydrogen</option>
                  <option>Claude 3.5 Sonnet</option>
                  <option>GPT-4o (OpenAI)</option>
                  <option>Grok 2 (xAI)</option>
                  <option>Meta Llama 3 70B</option>
                  <option>DeepSeek R1</option>
                  <option>Mistral Large</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#707080] uppercase tracking-wider mb-1 block">Character Limit</label>
                <select
                  value={targetCharLimit}
                  onChange={(e) => setTargetCharLimit(e.target.value)}
                  className="w-full bg-[#050507]/90 border border-[#16161c] rounded-lg px-2.5 py-1.5 text-[11px] text-[#ededf0] focus:outline-none focus:border-zinc-400 transition-colors"
                >
                  <option value="auto">Auto / Max Compression</option>
                  <option value="500">500 Characters</option>
                  <option value="1500">1,500 Characters</option>
                  <option value="4500">4,500 Characters</option>
                  <option value="10000">10,000 Characters</option>
                  <option value="20000">20,000 Characters</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 cursor-pointer py-1.5 group">
                  <input
                    type="checkbox"
                    checked={preserveKeyTerms}
                    onChange={(e) => setPreserveKeyTerms(e.target.checked)}
                    className="w-3.5 h-3.5 rounded bg-[#050507] border-[#22222a] text-zinc-300 focus:ring-0"
                  />
                  <span className="text-[11px] text-[#a0a0b0] group-hover:text-white transition-colors">Lossless Key Terms</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleCompress}
                disabled={loading || !prompt.trim()}
                className="flex-1 py-2.5 px-4 rounded-lg bg-zinc-100 hover:bg-white text-black font-bold text-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 cursor-pointer shadow-lg"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Compress Prompt</span>
              </button>

              <button
                onClick={handleAnalyze}
                disabled={analyzing || !prompt.trim()}
                className="py-2.5 px-3 rounded-lg bg-[#0e0e14] hover:bg-[#16161e] text-[#a0a0b0] hover:text-white text-xs font-semibold border border-[#1e1e26] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 cursor-pointer backdrop-blur-sm"
              >
                {analyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <BarChart3 className="w-3.5 h-3.5 text-zinc-300" />}
                <span>Audit</span>
              </button>
            </div>

          </SpotlightCard>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <SpotlightCard className="flex flex-col gap-3.5 flex-1 transition-transform duration-300 hover:-translate-y-1">
            
            <div className="flex items-center justify-between border-b border-[#16161c] pb-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('compressed')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                    activeTab === 'compressed'
                      ? 'bg-[#14141c] text-zinc-100 border border-[#22222a] shadow-sm'
                      : 'text-[#707080] hover:text-[#ededf0]'
                  }`}
                >
                  Output Result
                </button>
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                    activeTab === 'analysis'
                      ? 'bg-[#14141c] text-zinc-100 border border-[#22222a] shadow-sm'
                      : 'text-[#707080] hover:text-[#ededf0]'
                  }`}
                >
                  Health Audit
                </button>
                <button
                  onClick={() => setActiveTab('diff')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                    activeTab === 'diff'
                      ? 'bg-[#14141c] text-zinc-100 border border-[#22222a] shadow-sm'
                      : 'text-[#707080] hover:text-[#ededf0]'
                  }`}
                >
                  Diff View
                </button>
              </div>

              {result && (
                <div className="flex items-center gap-1.5 animate-in fade-in duration-300">
                  <button
                    onClick={saveToFavorites}
                    className="p-1.5 rounded bg-[#0d0d11] hover:bg-[#14141a] text-[#a0a0b0] hover:text-white transition-all hover:scale-105 border border-[#1e1e26]"
                    title="Save to Archives"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                  <button
                    onClick={() => downloadTxt(result.compressedPrompt)}
                    className="p-1.5 rounded bg-[#0d0d11] hover:bg-[#14141a] text-[#a0a0b0] hover:text-white transition-all hover:scale-105 border border-[#1e1e26]"
                    title="Download .txt"
                  >
                    <FileDown className="w-3.5 h-3.5 text-zinc-300" />
                  </button>
                  <button
                    onClick={() => copyToClipboard(result.compressedPrompt)}
                    className="px-2.5 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[11px] font-bold border border-zinc-700 transition-all hover:scale-105 active:scale-95 flex items-center gap-1 shadow-sm"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Tab 1: Compressed Result */}
            {activeTab === 'compressed' && (
              <div className="flex flex-col gap-3.5 flex-1 animate-in fade-in duration-300">
                {result ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 bg-[#050507]/90 border border-[#16161c] rounded-lg p-2.5 text-center backdrop-blur-sm">
                      <div>
                        <span className="text-[9px] text-[#707080] uppercase tracking-wider block">Reduction</span>
                        <span className="text-xs font-bold text-zinc-200">{result.estimatedTokenReduction}</span>
                      </div>
                      <div className="border-x border-[#16161c]">
                        <span className="text-[9px] text-[#707080] uppercase tracking-wider block">New Tokens</span>
                        <span className="text-xs font-bold text-zinc-400">~{compTokens} tok</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#707080] uppercase tracking-wider block">Clarity</span>
                        <span className="text-xs font-bold text-[#ededf0]">{result.analysisScore.clarity}/100</span>
                      </div>
                    </div>

                    <div className="relative flex-1 min-h-[200px]">
                      <textarea
                        readOnly
                        value={result.compressedPrompt}
                        className="w-full h-full min-h-[200px] bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 text-xs text-zinc-200 font-mono leading-relaxed focus:outline-none backdrop-blur-sm shadow-inner transition-all"
                      />
                    </div>

                    <div className="bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 flex flex-col gap-2 backdrop-blur-sm">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-300 font-semibold">Optimization Breakdown</span>
                      <p className="text-[11px] text-[#9090a0] leading-relaxed">{result.explanation}</p>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-[#555566] gap-2">
                    <Sparkles className="w-6 h-6 text-[#444455] animate-pulse" />
                    <p className="text-xs">No compressed output yet.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Analysis */}
            {activeTab === 'analysis' && (
              <div className="flex flex-col gap-3.5 flex-1 animate-in fade-in duration-300">
                {analysis ? (
                  <div className="flex flex-col gap-3">
                    <div className="bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 flex items-center justify-between text-xs backdrop-blur-sm">
                      <span>Health Score: <strong className="text-zinc-200">{analysis.score}/100</strong></span>
                      <span>Est. Tokens: <strong>~{analysis.estimatedTokens}</strong></span>
                    </div>

                    <div className="bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 flex flex-col gap-1.5 backdrop-blur-sm">
                      <span className="text-[10px] text-zinc-300 uppercase font-bold">Strengths</span>
                      {analysis.strengths.map((s, i) => (
                        <p key={i} className="text-[11px] text-[#9090a0]">✓ {s}</p>
                      ))}
                    </div>

                    <div className="bg-[#050507]/90 border border-[#16161c] rounded-lg p-3 flex flex-col gap-1.5 backdrop-blur-sm">
                      <span className="text-[10px] text-amber-400 uppercase font-bold">Weaknesses</span>
                      {analysis.weaknesses.map((w, i) => (
                        <p key={i} className="text-[11px] text-[#9090a0]">⚠ {w}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-[#555566] gap-2">
                    <BarChart3 className="w-6 h-6 text-[#444455] animate-pulse" />
                    <p className="text-xs">Click Audit to analyze prompt health.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Diff View */}
            {activeTab === 'diff' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 animate-in fade-in duration-300">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-[#707080] uppercase">Original ({origTokens} tok)</span>
                  <div className="flex-1 bg-[#050507]/90 border border-zinc-800/40 rounded-lg p-3 text-[11px] font-mono text-[#808090] overflow-y-auto max-h-[260px] backdrop-blur-sm">
                    {prompt || 'Empty'}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-zinc-200 uppercase">Compressed ({compTokens} tok)</span>
                  <div className="flex-1 bg-[#050507]/90 border border-zinc-700/40 rounded-lg p-3 text-[11px] font-mono text-zinc-200 overflow-y-auto max-h-[260px] backdrop-blur-sm">
                    {result ? result.compressedPrompt : 'Empty'}
                  </div>
                </div>
              </div>
            )}

          </SpotlightCard>
        </div>

      </main>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-[#08080c] border border-[#16161c] rounded-xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-5 backdrop-blur-xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between border-b border-[#16161c] pb-3">
              <h3 className="font-bold text-xs text-[#ededf0] uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4 text-zinc-300" />
                <span>Settings & API Key Replacer</span>
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-[#707080] hover:text-white text-xs">✕</button>
            </div>

            <div className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-2 bg-[#050507] p-3 rounded-lg border border-[#16161c]">
                <label className="font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Custom Gemini API Key Replacer</span>
                </label>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Enter your own Gemini API key for personal use across all free and paid tiers. Saved securely in your browser's local storage.
                </p>
                <div className="flex gap-2 pt-1">
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    className="flex-1 bg-[#0d0d11] border border-[#22222a] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
                  />
                  <button
                    onClick={() => saveApiKey(customApiKey)}
                    className="px-3 py-2 bg-zinc-200 hover:bg-white text-black font-bold rounded text-xs transition"
                  >
                    Save Key
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 bg-[#050507] p-3 rounded-lg border border-[#16161c]">
                <label className="font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-zinc-400" />
                  <span>UI Theme Selection</span>
                </label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: 'obsidian', label: 'Obsidian Black' },
                    { id: 'cyber', label: 'Cyber Blur' },
                    { id: 'midnight', label: 'Midnight Void' },
                    { id: 'mono', label: 'Monokai Dark' },
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => changeTheme(t.id)}
                      className={`p-2 rounded text-left border text-[11px] font-medium transition ${
                        theme === t.id 
                          ? 'bg-zinc-200 text-black border-white font-bold' 
                          : 'bg-[#0d0d11] text-zinc-400 border-[#22222a] hover:bg-[#14141a]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#050507] p-3 rounded-lg border border-[#16161c] text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <Github className="w-4 h-4 text-zinc-300" />
                  <a href="https://github.com/freakup-guy24/PromptCraft-Ai-" target="_blank" rel="noreferrer" className="hover:underline text-zinc-200">
                    github.com/freakup-guy24/PromptCraft-Ai-
                  </a>
                </div>
                <span className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded text-[10px]">Local Host</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-medium text-xs transition"
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Presets Modal */}
      {showPresetsModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-[#08080c] border border-[#16161c] rounded-xl max-w-xl w-full p-5 shadow-2xl flex flex-col gap-4 backdrop-blur-xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between border-b border-[#16161c] pb-3">
              <h3 className="font-bold text-xs text-[#ededf0] uppercase tracking-wider">Presets Library</h3>
              <button onClick={() => setShowPresetsModal(false)} className="text-[#707080] hover:text-white text-xs">✕</button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {PRESETS.map((p, idx) => (
                <div 
                  key={idx}
                  onClick={() => {
                    setPrompt(p.prompt);
                    setShowPresetsModal(false);
                    showToast(`Loaded: ${p.name}`);
                  }}
                  className="bg-[#050507] border border-[#16161c] hover:border-zinc-600 rounded-lg p-3 cursor-pointer transition flex flex-col gap-1 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200">{p.name}</span>
                    <span className="text-[9px] bg-[#121218] text-[#808090] px-1.5 py-0.5 rounded">{p.category}</span>
                  </div>
                  <p className="text-[11px] text-[#808090] line-clamp-2">{p.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Favorites Modal */}
      {showFavoritesModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-[#08080c] border border-[#16161c] rounded-xl max-w-xl w-full p-5 shadow-2xl flex flex-col gap-4 backdrop-blur-xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between border-b border-[#16161c] pb-3">
              <h3 className="font-bold text-xs text-[#ededf0] uppercase tracking-wider">Saved Archives ({savedFavorites.length})</h3>
              <button onClick={() => setShowFavoritesModal(false)} className="text-[#707080] hover:text-white text-xs">✕</button>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {savedFavorites.length === 0 ? (
                <p className="text-center text-[#555566] py-8 text-xs">No saved items in archives.</p>
              ) : (
                savedFavorites.map(item => (
                  <div key={item.id} className="bg-[#050507] border border-[#16161c] rounded-lg p-3 flex flex-col gap-2.5 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-200">{item.title}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-[#666677]">{item.date}</span>
                        <button onClick={() => removeFavorite(item.id)} className="text-[#666677] hover:text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-[#08080c] rounded p-2 text-[11px] font-mono text-[#9090a0] line-clamp-2">
                      {item.compressed}
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => downloadTxt(item.compressed, `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`)}
                        className="px-2.5 py-1 bg-[#0d0d11] hover:bg-[#14141a] text-zinc-300 text-[10px] rounded border border-[#1e1e26] transition flex items-center gap-1"
                      >
                        <FileDown className="w-3 h-3" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => copyToClipboard(item.compressed)}
                        className="px-2.5 py-1 bg-zinc-200 hover:bg-white text-black text-[10px] rounded font-bold transition"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
