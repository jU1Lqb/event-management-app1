import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, RefreshCw, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

// Helper function to load an external script
const loadScript = (src, onReady) => {
  if (document.querySelector(`script[src="${src}"]`)) {
    if (window.Html5Qrcode) {
      onReady();
    }
    return;
  }
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.onload = onReady;
  script.onerror = () => console.error(`Failed to load script: ${src}`);
  document.body.appendChild(script);
};


const CheckinPage = ({ addToast, setIsLoading }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [isLibraryReady, setIsLibraryReady] = useState(false); // New state to track the library
  const html5QrCodeRef = useRef(null);
  const readerId = "qr-reader";

  // Load the scanner script when the component mounts
  useEffect(() => {
    loadScript('https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js', () => {
      setIsLibraryReady(true);
    });
  }, []);

  const processCheckin = (qrCode) => {
    setIsLoading(true);
    setScanResult(null);
    const formData = new FormData();
    formData.append('action', 'checkin');
    formData.append('code', qrCode);

    fetch("http://localhost/event-checkin/api.php", {
        method: 'POST',
        body: formData
    })
      .then(res => res.json())
      .then(data => {
          setScanResult(data);
          // Optional: Show a toast notification based on the result
          if (data.type) {
            addToast(data.type.charAt(0).toUpperCase() + data.type.slice(1), data.message, data.type);
          }
      })
      .catch(err => {
          console.error("Check-in fetch error:", err);
          const errorMessage = 'Connection Error: Could not connect to the server.';
          setScanResult({ type: 'error', message: errorMessage });
          addToast('Error', errorMessage, 'error');
      })
      .finally(() => setIsLoading(false));
  };

  const handleManualCheckin = (e) => {
      e.preventDefault();
      if (qrInput.trim()) {
          processCheckin(qrInput.trim());
          setQrInput('');
      }
  };

  const stopScanner = useCallback(() => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      html5QrCodeRef.current.stop()
        .then(() => console.log("Scanner stopped successfully."))
        .catch(err => {
          console.error("Failed to stop scanner properly:", err);
        });
    }
    setIsScanning(false);
  }, []);

  const startScanner = useCallback(() => {
    if (!isLibraryReady) {
      addToast('Error', 'Scanner library not ready yet.', 'error');
      return;
    }
    
    if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new window.Html5Qrcode(readerId);
    }

    const qrCodeSuccessCallback = (decodedText, decodedResult) => {
      stopScanner();
      processCheckin(decodedText);
    };

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    
    setIsScanning(true);
    html5QrCodeRef.current.start(
        { facingMode: "environment" },
        config,
        qrCodeSuccessCallback
    ).catch(err => {
        addToast('Camera Error', 'Could not start camera. Please grant permission.', 'error');
        setIsScanning(false);
    });
  }, [isLibraryReady, addToast, stopScanner]);

  // Cleanup effect to stop the scanner when the component unmounts
  useEffect(() => {
    return () => {
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
            stopScanner();
        }
    };
  }, [stopScanner]);

  const resetScanner = () => {
    setScanResult(null);
    // The startScanner function will set isScanning to true
    startScanner();
  };

  return (
      <Card className="max-w-lg w-full mx-auto">
        <CardHeader>
          <CardTitle>Event Check-in</CardTitle>
          <CardDescription>Scan a guest's QR code or enter it manually.</CardDescription>
        </CardHeader>
        <CardContent>
            <div id={readerId} className={!isScanning ? 'hidden' : ''}></div>

            {!isScanning && !scanResult && (
              <div className="space-y-4">
                  <button 
                      onClick={startScanner} 
                      className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400"
                      disabled={!isLibraryReady}
                  >
                      <Camera size={20} /> {isLibraryReady ? 'Start Camera Scanner' : 'Loading Scanner...'}
                  </button>
                  <div className="text-center text-gray-500">OR</div>
                  <form onSubmit={handleManualCheckin} className="space-y-2">
                      <label htmlFor="qrInput" className="block text-sm font-medium text-gray-700">Enter QR Code Manually</label>
                      <input type="text" id="qrInput" value={qrInput} onChange={(e) => setQrInput(e.target.value)} className="block w-full rounded-md border-gray-300 shadow-sm p-2" placeholder="e.g., QR5f9d1a..." required />
                      <button type="submit" className="w-full bg-gray-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-gray-700 transition-colors">
                          Check In Manually
                      </button>
                  </form>
              </div>
            )}
            
            {scanResult && (
                <div className="text-center p-4 rounded-lg mt-4">
                    {scanResult.type === 'success' && <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />}
                    {scanResult.type === 'warning' && <AlertTriangle size={48} className="mx-auto text-yellow-500 mb-4" />}
                    {scanResult.type === 'error' && <XCircle size={48} className="mx-auto text-red-500 mb-4" />}
                    
                    <p className="text-lg font-semibold">{scanResult.message}</p>
                    {scanResult.user_name && <p>Guest: <span className="font-bold">{scanResult.user_name}</span></p>}
                    {scanResult.event_name && <p>Event: <span className="font-bold">{scanResult.event_name}</span></p>}

                    <button onClick={resetScanner} className="mt-6 w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
                        <RefreshCw size={16} /> Scan Next Ticket
                    </button>
                </div>
            )}

            {isScanning && (
                <button onClick={stopScanner} className="mt-4 w-full bg-red-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-red-700 transition-colors">
                    Stop Scanner
                </button>
            )}
        </CardContent>
      </Card>
  );
};

export default CheckinPage;
