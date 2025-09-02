import React, { useState, useEffect } from 'react';

// A function to handle loading the external script
const loadScript = (src, onReady) => {
  // Check if the script is already on the page
  if (document.querySelector(`script[src="${src}"]`)) {
    // If the library is already loaded, call the ready callback immediately
    if (window.QRCode) {
      onReady();
    }
    return;
  }

  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.onload = onReady; // Call the ready callback when the script has loaded
  script.onerror = () => console.error(`Failed to load script: ${src}`);
  document.body.appendChild(script);
};

const QRCodeGenerator = ({ text, size }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLibraryReady, setIsLibraryReady] = useState(false);

  // Step 1: Load the external library when the component mounts
  useEffect(() => {
    loadScript('https://cdn.jsdelivr.net/npm/qrcode@1/build/qrcode.min.js', () => {
      setIsLibraryReady(true); // Set state to true once the script is loaded
    });
  }, []);

  // Step 2: Generate the QR code *after* the library is ready
  useEffect(() => {
    // Only try to generate if the library is ready and we have text
    if (isLibraryReady && text) {
      window.QRCode.toDataURL(text, { width: size, margin: 2, errorCorrectionLevel: 'H' }, (err, url) => {
        setIsLoading(false);
        if (err) {
          console.error("QR Code Generation Error:", err);
          setError('Failed to generate QR Code.');
          return;
        }
        setQrCodeUrl(url);
      });
    }
  }, [isLibraryReady, text, size]); // This effect now depends on isLibraryReady

  if (isLoading) {
    return <div style={{ width: size, height: size }} className="bg-gray-200 rounded-lg flex items-center justify-center text-xs text-gray-500 animate-pulse">Generating...</div>;
  }
  
  if (error) {
     return <div style={{ width: size, height: size }} className="bg-red-100 rounded-lg flex items-center justify-center text-xs text-red-500 p-2 text-center">{error}</div>;
  }

  return <img src={qrCodeUrl} alt={`QR Code for ${text}`} width={size} height={size} />;
};

export default QRCodeGenerator;
