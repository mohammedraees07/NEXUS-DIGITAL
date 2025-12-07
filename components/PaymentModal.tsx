import React, { useState, useEffect } from 'react';
import { X, Loader2, CheckCircle, Lock, AlertCircle } from 'lucide-react';
import { Plan } from '../types';
import { getSession, updateUserSubscription, createPaymentIntent } from '../services/mockBackend';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Replace with your publishable key
const stripePromise = loadStripe('pk_test_TYooMQauvdEDq54NiTphI7jx');

interface PaymentModalProps {
  plan: Plan;
  onClose: () => void;
}

const CheckoutForm: React.FC<{ plan: Plan; onClose: () => void }> = ({ plan, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'success'>('form');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href, // This handles redirect scenarios
      },
      redirect: "if_required", // Prevent redirect if not needed (for simple card payments)
    });

    if (error) {
      setMessage(error.message || "An unexpected error occurred.");
      setIsLoading(false);
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      // Payment Succeeded, Update DB
      try {
        const session = getSession();
        if (session) {
          await updateUserSubscription(session.user.id, plan.tier);
          setStep('success');
          setTimeout(() => {
            onClose();
            window.location.reload();
          }, 3000);
        }
      } catch (dbError) {
        setMessage("Payment successful, but failed to update subscription. Please contact support.");
      }
      setIsLoading(false);
    } else {
      setMessage("Payment processing...");
      setIsLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center h-full animate-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-6">
          <CheckCircle size={32} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
        <p className="text-slate-400">You are now subscribed to the {plan.name} plan.</p>
        <p className="text-xs text-slate-500 mt-4">Closing automatically...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">Subscribe to {plan.name}</h2>
        <div className="text-3xl font-bold text-primary">${plan.price}<span className="text-sm text-slate-500 font-normal">/mo</span></div>
      </div>
      
      {message && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg mb-4 flex items-start">
           <AlertCircle size={16} className="mr-2 mt-0.5 flex-shrink-0" />
           <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <PaymentElement id="payment-element" options={{ layout: "tabs" }} />
        
        <button 
          disabled={isLoading || !stripe || !elements} 
          id="submit"
          className="w-full bg-primary hover:bg-indigo-500 text-white font-bold py-3.5 rounded-lg transition shadow-lg shadow-primary/20 flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : (
            <>
              <Lock size={16} />
              <span>Pay Now</span>
            </>
          )}
        </button>
      </form>
      
      <div className="mt-4 text-center text-xs text-slate-500 flex justify-center items-center space-x-1">
        <Lock size={10} />
        <span>Payments processed securely by Stripe</span>
      </div>
    </div>
  );
};

export const PaymentModal: React.FC<PaymentModalProps> = ({ plan, onClose }) => {
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState('');
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      navigate('/login');
      return;
    }

    setInitError(null);

    // Create PaymentIntent as soon as the page loads
    createPaymentIntent(plan.price * 100) // Convert to cents
      .then((secret) => setClientSecret(secret))
      .catch((err) => {
        console.error("Payment Init Error:", err);
        setInitError(err.message || "Failed to connect to payment server.");
      });
  }, [plan, navigate]);

  const appearance = {
    theme: 'night' as const,
    variables: {
      colorPrimary: '#4f46e5',
      colorBackground: '#0f172a',
      colorText: '#f8fafc',
      colorDanger: '#ef4444',
      fontFamily: 'Inter, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    },
  };

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative min-h-[400px]">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white z-10">
          <X size={20} />
        </button>

        {clientSecret ? (
          <Elements options={options} stripe={stripePromise}>
            <CheckoutForm plan={plan} onClose={onClose} />
          </Elements>
        ) : initError ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center min-h-[400px]">
            <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="text-red-500" size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Payment Unavailable</h3>
            <p className="text-slate-400 text-sm mb-6">{initError}</p>
            <p className="text-xs text-slate-600 mb-6 bg-slate-950 p-3 rounded">
              Check backend console for details.<br/>Ensure <code>STRIPE_SECRET_KEY</code> is set in <code>backend/.env</code>
            </p>
            <button onClick={onClose} className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg transition text-sm">
              Close
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-12 text-slate-400 min-h-[400px]">
            <Loader2 className="animate-spin mb-4 text-primary" size={32} />
            <p>Initializing Secure Checkout...</p>
          </div>
        )}
      </div>
    </div>
  );
};