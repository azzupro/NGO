import type { Metadata } from 'next';
import PayGateway from './components/PayGateway';

export const metadata: Metadata = {
  title: 'Payment Gateway',
  description:
    'Secure payment gateway demo supporting UPI, Card, and Net Banking.',
    
};

export default function PaymentGatewayPage() {
  return <PayGateway />;
}
