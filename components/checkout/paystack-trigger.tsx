"use client";

import { usePaystackPayment } from "react-paystack";
import { useEffect, useRef } from "react";

interface PaystackTriggerProps {
  config: {
    email: string;
    amount: number;
    publicKey: string;
    currency: string;
    reference: string;
    metadata: { name: string; custom_fields: never[] };
  };
  onSuccess: (transaction: { reference: string }) => void;
  onClose: () => void;
}

export default function PaystackTrigger({ config, onSuccess, onClose }: PaystackTriggerProps) {
  const initializePayment = usePaystackPayment(config);
  const hasTriggered = useRef(false);

  useEffect(() => {
    // fire exactly once, the moment a real reference (orderId) exists
    if (config.reference && !hasTriggered.current) {
      hasTriggered.current = true;
      initializePayment({ onSuccess, onClose });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.reference]);

  return null; // renders nothing — purely triggers the Paystack popup
}