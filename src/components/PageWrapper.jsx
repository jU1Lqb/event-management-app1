import React, { useEffect } from 'react';

const PageWrapper = ({ children, pageKey }) => {
  useEffect(() => {
    const styleId = 'page-transition-styles';
    if (document.getElementById(styleId)) {
      return;
    }
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .page-fade-in {
        animation: fadeIn 0.4s ease-out forwards;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <div key={pageKey} className="page-fade-in">
      {children}
    </div>
  );
};

export default PageWrapper;