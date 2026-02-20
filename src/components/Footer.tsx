import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="relative border-t border-lightGray bg-white">
      <div className="max-w-6xl mx-auto px-6 py-6 text-sm text-center text-charcoal opacity-70">
        © {new Date().getFullYear()} BookStore. All rights reserved.
      </div>

      {/* Help Button */}
      <button
        onClick={() => navigate('/help')}
        className="fixed bottom-6 right-6 h-12 w-12 rounded-full bg-primary text-white shadow-lg flex items-center justify-center hover:bg-primary/90"
        title="Help & FAQ"
      >
        <HelpCircle size={22} />
      </button>
    </footer>
  );
};

export default Footer;
