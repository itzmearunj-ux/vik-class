import { config } from '../config';
import { api } from './api';
import { Platform } from 'react-native';

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load payment gateway'));
    document.head.appendChild(s);
  });
}

/**
 * Pay for a course. Returns the paymentId on success, throws on failure/cancel.
 * - When the API has real Razorpay keys: opens Razorpay Checkout and verifies
 *   the signature server-side.
 * - Otherwise: simulates a successful payment (demo mode).
 */
export async function payForCourse(courseId: string, amountInr: number, title: string): Promise<string> {
  const order = await api.createOrder(courseId, amountInr);

  if (!order.live || order.keyId === 'mock' || Platform.OS !== 'web') {
    // Demo mode: brief simulated processing, then mark paid server-side.
    await new Promise((r) => setTimeout(r, 1200));
    await api.verifyPayment(order.orderId, `pay_mock_${Date.now()}`, 'mock');
    return `pay_mock_${Date.now()}`;
  }

  // Real Razorpay Checkout (web)
  const keyId = config.razorpayKeyId || order.keyId;
  await loadScript('https://checkout.razorpay.com/v1/checkout.js');

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Bloom Class',
      description: title,
      prefill: {},
      theme: { color: '#EA580C' },
      handler: async (resp: RazorpaySuccessResponse) => {
        try {
          await api.verifyPayment(
            resp.razorpay_order_id,
            resp.razorpay_payment_id,
            resp.razorpay_signature,
          );
          resolve(resp.razorpay_payment_id);
        } catch (e: any) {
          reject(new Error(e?.message || 'Payment verification failed'));
        }
      },
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    });
    rzp.on('payment.failed', (resp: any) => {
      reject(new Error(resp?.error?.description || 'Payment failed'));
    });
    rzp.open();
  });
}
