import { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, Users, Receipt, ArrowRight, Wallet, Copy, Check, RotateCcw, MapPin } from 'lucide-react';

const STORAGE_KEY = 'hitungan_jalan_v1';

export default function App() {
  const savedData = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [tripTitle, setTripTitle] = useState(savedData?.tripTitle || '');
  const [members, setMembers] = useState(savedData?.members || ['Andi', 'Budi', 'Citra']);
  const [newMember, setNewMember] = useState('');

  const [expenses, setExpenses] = useState(
    savedData?.expenses || [
      { id: 1, title: 'Makan Siang', amount: 150000, paidBy: 'Andi', splitBetween: ['Andi', 'Budi', 'Citra'] },
    ]
  );
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(members[0] || '');
  const [splitBetween, setSplitBetween] = useState(members);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tripTitle, members, expenses }));
  }, [tripTitle, members, expenses]);

  const formatIDR = (num) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const handleAddMember = (e) => {
    e.preventDefault();
    const trimmed = newMember.trim();
    if (!trimmed || members.includes(trimmed)) return;
    const updated = [...members, trimmed];
    setMembers(updated);
    setSplitBetween(updated);
    if (!paidBy) setPaidBy(trimmed);
    setNewMember('');
  };

  const toggleSplitMember = (name) => {
    setSplitBetween((prev) =>
      prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]
    );
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!title.trim() || numAmount <= 0 || !paidBy || splitBetween.length === 0) return;

    setExpenses([
      ...expenses,
      {
        id: Date.now(),
        title: title.trim(),
        amount: numAmount,
        paidBy,
        splitBetween,
      },
    ]);
    setTitle('');
    setAmount('');
  };

  const handleDeleteExpense = (id) => {
    setExpenses(expenses.filter((exp) => exp.id !== id));
  };

  const handleResetTrip = () => {
    if (!window.confirm('Hapus semua data anggota dan pengeluaran?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setTripTitle(''); // <-- Add this line
    setMembers([]);
    setExpenses([]);
    setPaidBy('');
    setSplitBetween([]);
  };

  const settlements = useMemo(() => {
    const balances = {};
    members.forEach((m) => (balances[m] = 0));

    expenses.forEach((exp) => {
      if (balances[exp.paidBy] !== undefined) {
        balances[exp.paidBy] += exp.amount;
      }
      const share = exp.amount / exp.splitBetween.length;
      exp.splitBetween.forEach((person) => {
        if (balances[person] !== undefined) {
          balances[person] -= share;
        }
      });
    });

    const debtors = [];
    const creditors = [];
    Object.entries(balances).forEach(([person, bal]) => {
      if (bal < -1) debtors.push({ person, amount: -bal });
      if (bal > 1) creditors.push({ person, amount: bal });
    });

    const txns = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amount, creditors[j].amount);
      txns.push({
        from: debtors[i].person,
        to: creditors[j].person,
        amount: Math.round(pay),
      });
      debtors[i].amount -= pay;
      creditors[j].amount -= pay;
      if (debtors[i].amount < 1) i++;
      if (creditors[j].amount < 1) j++;
    }

    return txns;
  }, [members, expenses]);

  const totalTripCost = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleCopySummary = () => {
    const headerText = tripTitle.trim()
      ? `*Ringkasan Hitungan Jalan: ${tripTitle.trim()}*`
      : `*Ringkasan Hitungan Jalan*`;

    const lines = [
      // `*Ringkasan Hitungan Jalan*`,
      headerText,
      `Total Pengeluaran: ${formatIDR(totalTripCost)}`,
      ``,
      `*Pelunasan:*`,
      ...(settlements.length === 0
        ? ['Semua sudah lunas!']
        : settlements.map((s) => `• ${s.from} → ${s.to}: ${formatIDR(s.amount)}`)),
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-8 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Hitungan Jalan</h1>
            <p className="text-sm text-slate-500">Catat pengeluaran liburan & hitung pelunasan
              {/* {tripTitle.trim()&&({tripTitle.trim()} */}
              </p>
            {/* Add these lines right below the <p> tag */}
             {tripTitle.trim() && (
            //   // <p className="mt-1 inline-block px-2.5 py-0.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full">
               <p> 
              {tripTitle.trim()}
               </p>
            )}
            <p><strong><font color ="red">YANG PERLU DITAMBAH:
              {/* <br> */}  
              <p>1. dibagi untuk siapa saja perlu dibenerin ux-nya karena gak jelas dia selected apa engga </p>
              <p>2. perlu dibikin 1 orang jadi ketua perjalanan dan bisa ngebagi link yang sama ke beberapa orang</p>
              <p>3. perlu dipikirin owner page-nya ini siapa</p>
              <p>4. ngedit/ngapus anggota liburan</p>
              <p>5. nambah tag pengeluarannya pake cash/qris buat dokumentasi</p>
              <p>6. next dev: kalo gak bisa image prosessing, bikin mesin untuk bisa ngitung split bill</p>
              </font></strong></p>
          </div>
          <button
            type="button"
            onClick={handleResetTrip}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </header>

                {/* 0. Trip Title Section */}
        <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <MapPin className="w-5 h-5 text-indigo-600" />
            <h2>Judul Perjalanan</h2>
          </div>
          <input
            type="text"
            placeholder="Masukkan Judul Perjalanan (misal: Liburan Bandung)"
            value={tripTitle}
            onChange={(e) => setTripTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </section>


        <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Users className="w-5 h-5 text-blue-600" />
            <h2>Anggota Liburan ({members.length})</h2>
          </div>

          <form onSubmit={handleAddMember} className="flex gap-2">
            <input
              type="text"
              placeholder="Nama anggota baru..."
              value={newMember}
              onChange={(e) => setNewMember(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {members.map((member) => (
              <span
                key={member}
                className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full border border-blue-200"
              >
                {member}
              </span>
            ))}
          </div>
        </section>

        <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Receipt className="w-5 h-5 text-emerald-600" />
            <h2>Tambah Pengeluaran</h2>
          </div>

          <form onSubmit={handleAddExpense} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Untuk apa? (misal: Tiket Masuk)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="number"
                placeholder="Nominal (Rp)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Dibayar oleh:</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {members.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Dibagi untuk siapa saja:</label>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => {
                  const selected = splitBetween.includes(m);
                  return (
                    <button
                      type="button"
                      key={m}
                      onClick={() => toggleSplitMember(m)}
                      className={`px-3 py-1 text-xs font-medium rounded-full border cursor-pointer transition ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 cursor-pointer"
            >
              Simpan Pengeluaran
            </button>
          </form>
        </section>

        <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-slate-800">Daftar Pengeluaran</h2>
            <span className="text-xs font-semibold text-slate-500">Total: {formatIDR(totalTripCost)}</span>
          </div>

          {expenses.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Belum ada pengeluaran dicatat.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <li key={exp.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm text-slate-900">{exp.title}</p>
                    <p className="text-xs text-slate-500">
                      Dibayar <span className="font-semibold text-slate-700">{exp.paidBy}</span> • Untuk{' '}
                      {exp.splitBetween.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm text-slate-800">{formatIDR(exp.amount)}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-slate-900 text-white p-5 rounded-2xl shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Wallet className="w-5 h-5 text-amber-400" />
              <h2>Ringkasan Pelunasan</h2>
            </div>
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Tersalin!' : 'Salin ke WA'}
            </button>
          </div>

          {settlements.length === 0 ? (
            <p className="text-sm text-slate-400">Semua sudah lunas / impas!</p>
          ) : (
            <ul className="space-y-2">
              {settlements.map((s, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between bg-slate-800/80 px-4 py-2.5 rounded-xl text-sm"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span className="text-rose-300">{s.from}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span className="text-emerald-300">{s.to}</span>
                  </span>
                  <span className="font-bold text-amber-300">{formatIDR(s.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
