import React from 'react';
import { ECMWFTester } from './ECMWFTester';

export const ECMWFTestView: React.FC = () => {
  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        <ECMWFTester />
      </div>
    </div>
  );
};