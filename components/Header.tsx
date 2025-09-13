import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center gap-3">
        <SparklesIcon className="w-8 h-8 text-fuchsia-500" />
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400 text-transparent bg-clip-text">
          Frustration Fixer
        </h1>
        <SparklesIcon className="w-8 h-8 text-cyan-400" />
      </div>
      <p className="mt-2 text-gray-600">
        Convert your tension into Furfuri Nagar fun!
      </p>
    </header>
  );
};

export default Header;