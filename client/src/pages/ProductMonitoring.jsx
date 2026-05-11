import { useState, useEffect } from 'react';
import { getProducts } from '../utils/api';
import { Search, Filter, CheckCircle2, AlertTriangle, Clock, Package, QrCode, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';

export default function ProductMonitoring() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showQR, setShowQR] = useState(null);

  useEffect(() => { fetchProducts(); }, [page, statusFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, search: search || undefined, status: statusFilter || undefined };
      const { data } = await getProducts(params);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchProducts(); };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(5, 150, 105);
    doc.text('AMU-MRL Product Safety Report', 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Products: ${total}`, 14, 36);

    let y = 48;
    doc.setFontSize(8);
    const headers = ['Product ID', 'Farmer', 'Product', 'Antimicrobial', 'MRL Result', 'Threshold', 'Status'];
    headers.forEach((h, i) => { doc.setTextColor(80); doc.setFont(undefined, 'bold'); doc.text(h, 14 + i * 27, y); });
    y += 6;

    products.forEach(p => {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0);
      const row = [p.productId, p.farmerName?.substring(0, 12), p.productType, p.antimicrobialUsed?.substring(0, 12), p.labResultMRL !== null ? `${p.labResultMRL}` : '—', `${p.safeMRLThreshold}`, p.safetyStatus?.toUpperCase()];
      row.forEach((val, i) => {
        if (i === 6) doc.setTextColor(p.safetyStatus === 'safe' ? [5, 150, 105] : p.safetyStatus === 'unsafe' ? [220, 38, 38] : [200, 150, 0]);
        doc.text(String(val), 14 + i * 27, y);
      });
      y += 5;
    });

    doc.save('AMU-MRL-Product-Report.pdf');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Package className="w-7 h-7 text-primary-500" /> Product Monitoring</h1>
          <p className="text-slate-500 dark:text-slate-400">Track and monitor all livestock product safety statuses</p>
        </div>
        <button onClick={exportPDF} className="btn-outline flex items-center gap-2 text-sm"><Download className="w-4 h-4" /> Export PDF</button>
      </div>

      {/* Search & Filters */}
      <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <form onSubmit={handleSearch} className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by ID, farmer, antimicrobial..." className="input-field pl-10 py-2" />
        </form>
        <div className="flex gap-2">
          {[{ val: '', label: 'All' }, { val: 'safe', label: '✓ Safe' }, { val: 'unsafe', label: '✗ Unsafe' }, { val: 'pending', label: '⏳ Pending' }].map(f => (
            <button key={f.val} onClick={() => { setStatusFilter(f.val); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${statusFilter === f.val ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><span className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* Product Cards Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {products.map((p, i) => (
              <div key={p._id} className={`glass-card-hover p-5 border-l-4 cursor-pointer animate-slide-up ${p.safetyStatus === 'safe' ? 'border-green-500' : p.safetyStatus === 'unsafe' ? 'border-red-500' : 'border-yellow-500'}`}
                style={{ animationDelay: `${i * 50}ms` }} onClick={() => setSelectedProduct(p)}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-sm font-bold">{p.productId}</span>
                  {p.safetyStatus === 'safe' && <span className="safe-badge text-xs"><CheckCircle2 className="w-3.5 h-3.5" /> SAFE</span>}
                  {p.safetyStatus === 'unsafe' && <span className="unsafe-badge text-xs"><AlertTriangle className="w-3.5 h-3.5" /> BLOCKED</span>}
                  {p.safetyStatus === 'pending' && <span className="pending-badge text-xs"><Clock className="w-3.5 h-3.5" /> PENDING</span>}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{p.farmerName} — <span className="capitalize">{p.productType?.replace('_', ' ')}</span></p>
                <p className="text-xs text-slate-400">{p.antimicrobialUsed} • {p.region}</p>

                {p.labResultMRL !== null && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Residue: {p.labResultMRL} µg/kg</span>
                      <span>MRL: {p.safeMRLThreshold} µg/kg</span>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${p.safetyStatus === 'safe' ? 'bg-gradient-to-r from-green-400 to-green-500' : 'bg-gradient-to-r from-red-400 to-red-500'}`}
                        style={{ width: `${Math.min((p.labResultMRL / p.safeMRLThreshold) * 100, 100)}%` }} />
                    </div>
                    {p.safetyPercentage !== null && <p className={`text-xs font-bold mt-1 ${p.safetyStatus === 'safe' ? 'text-green-600' : 'text-red-600'}`}>Safety Score: {p.safetyPercentage}%</p>}
                  </div>
                )}

                <div className="mt-3 flex justify-end">
                  <button onClick={e => { e.stopPropagation(); setShowQR(p); }} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" title="QR Code">
                    <QrCode className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><ChevronLeft className="w-5 h-5" /></button>
              <span className="px-4 py-2 text-sm font-medium">Page {page} of {pages}</span>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><ChevronRight className="w-5 h-5" /></button>
            </div>
          )}
        </>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setSelectedProduct(null)}>
          <div className="glass-card w-full max-w-lg p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">{selectedProduct.productId}</h2>
              {selectedProduct.safetyStatus === 'safe' && <span className="safe-badge"><CheckCircle2 className="w-4 h-4" /> SAFE FOR MARKET</span>}
              {selectedProduct.safetyStatus === 'unsafe' && <span className="unsafe-badge"><AlertTriangle className="w-4 h-4" /> BLOCKED / UNSAFE</span>}
              {selectedProduct.safetyStatus === 'pending' && <span className="pending-badge"><Clock className="w-4 h-4" /> PENDING</span>}
            </div>

            {selectedProduct.safetyStatus === 'unsafe' && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-400 font-medium">
                ⚠️ This product CANNOT enter the market. Antimicrobial residue exceeds the safe MRL threshold.
              </div>
            )}

            <div className="space-y-2 text-sm">
              {Object.entries({ 'Farmer Name': selectedProduct.farmerName, 'Animal Type': selectedProduct.animalType, 'Product Type': selectedProduct.productType?.replace('_', ' '), 'Antimicrobial Used': selectedProduct.antimicrobialUsed, 'Dosage': selectedProduct.dosage, 'Date of Administration': selectedProduct.dateOfAdministration ? new Date(selectedProduct.dateOfAdministration).toLocaleDateString() : 'N/A', 'Withdrawal Period': `${selectedProduct.withdrawalPeriod} days`, 'Region': selectedProduct.region, 'Lab Result': selectedProduct.labResultMRL !== null ? `${selectedProduct.labResultMRL} µg/kg` : 'Pending', 'Safe MRL Threshold': `${selectedProduct.safeMRLThreshold} µg/kg`, 'Safety Percentage': selectedProduct.safetyPercentage !== null ? `${selectedProduct.safetyPercentage}%` : 'N/A', 'Lab Name': selectedProduct.labName || 'N/A', 'Batch': selectedProduct.batchNumber || 'N/A' }).map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0"><span className="text-slate-500 font-medium">{k}</span><span className="font-semibold">{v}</span></div>
              ))}
            </div>
            <button onClick={() => setSelectedProduct(null)} className="mt-6 btn-outline w-full">Close</button>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowQR(null)}>
          <div className="glass-card p-8 text-center animate-fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Product Traceability QR Code</h3>
            <div className="bg-white p-4 rounded-xl inline-block mb-4">
              <QRCodeSVG value={JSON.stringify({ id: showQR.productId, product: showQR.productType, farmer: showQR.farmerName, status: showQR.safetyStatus, mrl: showQR.labResultMRL, threshold: showQR.safeMRLThreshold })} size={200} />
            </div>
            <p className="text-sm text-slate-500">{showQR.productId} — {showQR.safetyStatus?.toUpperCase()}</p>
            <button onClick={() => setShowQR(null)} className="mt-4 btn-outline">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
