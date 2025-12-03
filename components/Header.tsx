import React from 'react';
import { Atom, GraduationCap } from 'lucide-react';
import { APP_NAME, APP_SUBTITLE } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Atom size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              {APP_NAME}
            </h1>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              {APP_SUBTITLE}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            <GraduationCap size={16} />
            <span className="text-xs font-semibold">Modo Docente</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
