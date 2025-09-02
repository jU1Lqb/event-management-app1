import React from 'react';

// Grouped all Card components into one file for simplicity
export const Card = ({ children, className }) => (
  <div className={`bg-white rounded-xl shadow-lg p-6 border border-gray-200 ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ children }) => <div className="mb-4">{children}</div>;
export const CardTitle = ({ children }) => <h3 className="text-xl font-bold text-gray-900">{children}</h3>;
export const CardDescription = ({ children }) => <p className="text-sm text-gray-500">{children}</p>;
export const CardContent = ({ children }) => <div>{children}</div>;