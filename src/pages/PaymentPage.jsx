import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

const PaymentPage = ({ navigate, handlePaymentSuccess, event }) => {
  const [isPaying, setIsPaying] = useState(false);

  const simulatePayment = () => {
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      handlePaymentSuccess(event);
    }, 2000);
  };

  if (!event) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4 text-center">
        <p className="text-lg text-gray-600">No event selected for payment. Please go back to the <button onClick={() => navigate('events')} className="text-indigo-600 hover:underline">events page</button>.</p>
      </div>
    );
  }

  return (
      <Card className="max-w-lg w-full mx-auto">
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
          <CardDescription>Complete your purchase for **{event.name}**.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div>
              <label htmlFor="cardName" className="block text-sm font-medium text-gray-700">Card Holder Name</label>
              <input type="text" id="cardName" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" required />
            </div>
            <div>
              <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700">Card Number</label>
              <input type="text" id="cardNumber" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiry" className="block text-sm font-medium text-gray-700">Expiry Date</label>
                <input type="text" id="expiry" placeholder="MM/YY" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" required />
              </div>
              <div>
                <label htmlFor="cvc" className="block text-sm font-medium text-gray-700">CVC</label>
                <input type="text" id="cvc" placeholder="***" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" required />
              </div>
            </div>
            <button type="button" onClick={simulatePayment} className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2" disabled={isPaying}>
              {isPaying && (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {isPaying ? 'Processing...' : `Pay $${parseFloat(event.price).toFixed(2)}`}
            </button>
          </form>
          <div className="text-center mt-4">
            <button onClick={() => navigate('events')} className="text-sm text-indigo-600 hover:underline">Cancel Payment</button>
          </div>
        </CardContent>
      </Card>
  );
};

export default PaymentPage;