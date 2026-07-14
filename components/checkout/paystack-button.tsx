// components/checkout/paystack-button.tsx
"use client";

import { usePaystackPayment } from "react-paystack";

interface PaystackButtonProps {
  config: any;
  onSuccess: (ref: any) => void;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function PaystackButton({
  config,
  onSuccess,
  onClose,
  children,
  className,
  disabled,
}: PaystackButtonProps) {
  const initializePayment = usePaystackPayment(config);

  return (
    <button
      type="button"
      disabled={disabled}
      className={className}
      onClick={() => initializePayment({ onSuccess, onClose })}
    >
      {children}
    </button>
  );
}