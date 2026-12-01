'use client';

import { useState } from 'react';

export default function Home() {
  const [brand, setBrand] = useState('Farhang');
  const [country, setCountry] = useState('PK');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('transcript');
  const [copied, setCopied] = useState(false);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!brand.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch(`/api/scan?brand=${encodeURIComponent(brand)}&country=${country}`);
      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.error || 'Failed to scan ads.');
      }

      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyTranscript = () => {
    if (!data?.transcript) return;
    navigator.clipboard.writeText(data.transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    if (!data?.transcript) return;
    const blob = new Blob([data.transcript], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${brand.toLowerCase()}_meta_ads_transcript.txt`;
    a.click();
  };

  const downloadCsv = () => {
    if (!data?.ads) return;
    const headers = ['Ad ID', 'Brand', 'Date', 'Platforms', 'Headline', 'Primary Copy'];
    const rows = data.ads.map(ad => [
      `"${ad.id}"`,
      `"${ad.page_name || brand}"`,
      `"${(ad.ad_delivery_start_time || '').substring(0, 10)}"`,
      `"${(ad.publisher_platforms || []).join(', ')}"`,
      `"${(ad.ad_creative_link_titles || []).join(' | ').replace(/"/g, '""')}"`,
      `"${(ad.ad_creative_bodies || []).join(' ').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${brand.toLowerCase()}_meta_ads.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
            ∞
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">AdSwipe Studio</h1>
            <p className="text-[11px] text-slate-400">Meta Ad Library Copy & Transcript Generator</p>
          </div>
        </div>
        <div className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-medium">
          Free Public Tool
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Extract Ad Copy for Any Brand
          </h2>
          <p className="text-sm text-slate-400">
            Search any competitor on Meta Ad Library. Get all active ads, hooks, headlines, and a copywriter-ready transcript in seconds.
          </p>
        </div>

        <form onSubmit={handleScan} className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col sm:flex-row gap-3 shadow-xl">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Enter brand name (e.g. Farhang, Nike, Khaadi)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 font-medium"
              required
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="PK">Pakistan (PK)</option>
              <option value="US">United States (US)</option>
              <option value="GB">United Kingdom (GB)</option>
              <option value="AE">United Arab Emirates (AE)</option>
              <option value="ALL">All Countries</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition shadow-lg shadow-blue-600/20 shrink-0 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">🔄</span>
                <span>Scanning...</span>
              </>
            ) : (
              <span>Scan Ads</span>
            )}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs text-center font-medium">
            ⚠️ {error}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {data.isMock && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs text-center">
                ℹ️ <strong>Demo Mode:</strong> Add your free <code>META_ACCESS_TOKEN</code> in Vercel to query live production data.
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Total Ads</span>
                <div className="text-2xl font-bold mt-1 text-white">{data.total}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Target Region</span>
                <div className="text-2xl font-bold mt-1 text-blue-400">{data.country}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Brand Analyzed</span>
                <div className="text-2xl font-bold mt-1 text-purple-400 truncate">{data.brand}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Status</span>
                <div className="text-2xl font-bold mt-1 text-emerald-400">Active</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <div>
                <h4 className="text-sm font-bold text-white">Ad Transcript Ready</h4>
                <p className="text-xs text-slate-400">Formatted for LLMs, media buyers, and copywriters.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={downloadTxt}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
                >
                  📄 Download .TXT
                </button>
                <button
                  onClick={downloadCsv}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition shadow"
                >
                  📊 Download .CSV
                </button>
              </div>
            </div>

            <div>
              <div className="flex border-b border-slate-800 gap-4 mb-4">
                <button
                  onClick={() => setActiveTab('transcript')}
                  className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                    activeTab === 'transcript' ? 'text-blue-400 border-blue-500' : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  📝 Full Transcript
                </button>
                <button
                  onClick={() => setActiveTab('grid')}
                  className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                    activeTab === 'grid' ? 'text-blue-400 border-blue-500' : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  🖼️ Ad Feed Cards ({data.ads.length})
                </button>
              </div>

              {activeTab === 'transcript' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative">
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800">
                    <span className="text-xs font-mono text-slate-400">{data.brand.toLowerCase()}_transcript.txt</span>
                    <button
                      onClick={copyTranscript}
                      className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded text-slate-300 font-medium transition"
                    >
                      {copied ? '✓ Copied!' : 'Copy All Text'}
                    </button>
                  </div>
                  <pre className="font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-[500px]">
                    {data.transcript}
                  </pre>
                </div>
              )}

              {activeTab === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.ads.map((ad, idx) => (
                    <div key={ad.id || idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{ad.page_name || data.brand}</span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">Active</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                          {(ad.ad_creative_bodies || []).join('\n\n') || '[No primary text]'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80">
                        <div className="text-xs font-bold text-blue-400">
                          {(ad.ad_creative_link_titles || []).join(' | ') || 'Ad Headline'}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-2 flex items-center justify-between">
                          <span>Platforms: {(ad.publisher_platforms || []).join(', ')}</span>
                          <a href={ad.ad_snapshot_url} target="_blank" rel="noreferrer" className="underline hover:text-white">
                            View on Meta ↗
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
