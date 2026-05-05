import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useModal } from '../contexts/ModalContext';
import { Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminLoginButton() {
  const { user, isAdmin } = useAuth();
  const { openLoginModal } = useModal();
  const { language } = useLanguage();
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (isAdmin) {
      // If already logged in as admin, navigate to admin dashboard
      navigate('/admin');
    } else {
      // Otherwise, open login modal
      openLoginModal();
    }
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-24 right-6 bg-cyan-800 hover:bg-cyan-700 text-white p-3 rounded-full shadow-lg transition-all duration-300 z-40 flex items-center justify-center"
      aria-label="Admin Access"
    >
      <Shield className="h-6 w-6" />
    </button>
  );
}