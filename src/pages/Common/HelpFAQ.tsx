import React, { useState, useMemo } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  Mail, 
  MessageSquare, 
  BookOpen, 
  Search,
  X,
  ShieldAlert
} from 'lucide-react';
import { Role } from '@/src/types'; // Pastikan path import sesuai

// --- DATA TYPES ---
interface FAQItem {
  question: string;
  answer: string;
}

// --- DATA CONSTANTS ---
const FAQ_BY_ROLE: Record<string, FAQItem[]> = {
  [Role.BUYER]: [
    {
      question: 'Bagaimana cara melakukan pembayaran?',
      answer: 'Setelah checkout, Anda akan diarahkan ke halaman pembayaran. Pilih metode (E-wallet/Transfer) dan bayar sesuai invoice yang muncul.'
    },
    {
      question: 'Kapan pesanan saya dikirim?',
      answer: 'Penjual memiliki waktu maksimal 24 jam untuk mengonfirmasi. Setelah dikonfirmasi, sistem logistik kami akan mensimulasikan pengiriman secara otomatis.'
    }
  ],
  [Role.SELLER]: [
    {
      question: 'Bagaimana cara konfirmasi pesanan masuk?',
      answer: 'Buka Dashboard Seller, pilih menu "Pesanan Baru", lalu klik tombol "Konfirmasi" pada buku yang tersedia.'
    },
    {
      question: 'Mengapa status buku saya "Out of Stock"?',
      answer: 'Hal ini terjadi jika stok di database bernilai 0 atau sudah habis terjual. Anda bisa mengupdate stok di menu Kelola Buku.'
    }
  ],
  [Role.SUPERADMIN]: [
    {
      question: 'Bagaimana cara verifikasi kategori baru?',
      answer: 'Masuk ke menu Category, tinjau permintaan kategori dari seller, lalu klik setujui atau tolak.'
    },
    {
      question: 'Cara menonaktifkan user yang melanggar?',
      answer: 'Buka menu User, cari nama pengguna yang dimaksud, klik detail dan pilih opsi "Suspend Account".'
    }
  ],
  GENERAL: [
    {
      question: 'Apakah aplikasi Arkana aman?',
      answer: 'Ya, setiap transaksi dilindungi oleh sistem verifikasi otomatis dan data pengguna dienkripsi dengan aman.'
    }
  ]
};

interface HelpFAQProps {
  user: any; // Sesuaikan dengan tipe user kamu
}

const HelpFAQ: React.FC<HelpFAQProps> = ({ user }) => {
  const currentRole = user?.role || Role.BUYER; 
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFAQ = useMemo(() => {
    const roleSpecific = FAQ_BY_ROLE[currentRole] || [];
    const general = FAQ_BY_ROLE['GENERAL'] || [];
    const combined = [...roleSpecific, ...general];

    return combined.filter(faq => 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [currentRole, searchQuery]);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-10 px-4 animate-in fade-in duration-700">
      
      {/* SECTION 1: HEADER & SEARCH */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-[24px] bg-black text-white shadow-xl shadow-black/20">
            {currentRole === Role.SUPERADMIN ? <ShieldAlert size={36} /> : <HelpCircle size={36} />}
          </div>
          <div>
            <h1 className="text-4xl font-black italic text-gray-900 tracking-tighter uppercase leading-none">
              Help & FAQ
            </h1>
            <p className="text-gray-400 font-bold text-sm uppercase tracking-widest mt-1">
              Pusat Bantuan <span className="text-black">{currentRole}</span>
            </p>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
          <input 
            type="text"
            placeholder="Cari bantuan..."
            className="pl-12 pr-10 py-4 bg-white border-2 border-gray-100 rounded-[22px] outline-none w-full md:w-80 focus:border-black transition-all shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* SECTION 2: QUICK HELP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <HelpCard 
          icon={<BookOpen className="text-indigo-600" />} 
          title="Panduan Sistem" 
          desc={currentRole === Role.SUPERADMIN ? "Manual manajemen database." : "Panduan transaksi & fitur."}
          color="hover:border-indigo-200"
        />
        <HelpCard 
          icon={<MessageSquare className="text-emerald-600" />} 
          title="Live Support" 
          desc="Tanya admin via chat real-time."
          color="hover:border-emerald-200"
        />
        <HelpCard 
          icon={<Mail className="text-amber-600" />} 
          title="Email Kami" 
          desc="help@arkana-store.com"
          color="hover:border-amber-200"
        />
      </div>

      {/* SECTION 3: ACCORDION FAQ */}
      <div className="bg-white rounded-[40px] border-2 border-gray-50 shadow-sm overflow-hidden">
        <div className="p-8 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-black italic uppercase tracking-tight text-gray-800">
            Pertanyaan yang sering diajukan
          </h2>
          <span className="text-[10px] font-black bg-white border px-3 py-1 rounded-full uppercase text-gray-400">
            {filteredFAQ.length} Topik
          </span>
        </div>

        <div className="divide-y divide-gray-50">
          {filteredFAQ.length > 0 ? filteredFAQ.map((faq, index) => (
            <div key={index} className="group transition-all">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center p-8 text-left hover:bg-gray-50/50 transition-all"
              >
                <span className={`text-lg font-bold tracking-tight transition-colors ${openIndex === index ? 'text-black' : 'text-gray-500 group-hover:text-black'}`}>
                  {faq.question}
                </span>
                <div className={`p-2 rounded-xl transition-all duration-300 ${openIndex === index ? 'bg-black text-white rotate-180 shadow-lg' : 'bg-gray-100 text-gray-400'}`}>
                   <ChevronDown size={20} />
                </div>
              </button>

              {openIndex === index && (
                <div className="px-8 pb-8 animate-in slide-in-from-top-3 duration-300">
                  <div className="p-6 bg-gray-900 rounded-[24px] text-gray-300 text-sm font-medium leading-relaxed relative overflow-hidden">
                    <div className="relative z-10">{faq.answer}</div>
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-white">
                        <HelpCircle size={80} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )) : (
            <div className="p-20 text-center">
              <p className="text-gray-400 font-bold italic uppercase tracking-widest">Pencarian tidak ditemukan...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const HelpCard = ({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) => (
  <div className={`bg-white p-8 rounded-[32px] border-2 border-transparent shadow-sm transition-all group cursor-pointer ${color} hover:shadow-xl hover:-translate-y-1`}>
    <div className="p-4 bg-gray-50 w-fit rounded-2xl mb-6 group-hover:rotate-12 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="font-black italic uppercase text-md text-gray-900 mb-2">{title}</h3>
    <p className="text-xs text-gray-400 font-bold leading-relaxed uppercase tracking-tighter italic">{desc}</p>
  </div>
);

export default HelpFAQ;