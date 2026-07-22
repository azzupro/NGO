'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import { Toast, ToastData } from "@/app/payment-gateway/components/Toast";
import { fmtAmount } from "@/app/payment-gateway/lib/utils";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

function DonationForm() {
  const searchParams = useSearchParams();
  const ngoName = searchParams.get("ngoName");

  const [donorName, setDonorName] = useState("");
  const [contact, setContact] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState(ngoName ? `Donation for ${ngoName}` : "");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [success, setSuccess] = useState<{ amount: number } | null>(null);
  const scriptReadyRef = useRef(false);

  useEffect(() => {
    if (ngoName) setPurpose(`Donation for ${ngoName}`);
  }, [ngoName]);

  const showToast = (msg: string, type: ToastData["type"]) => setToast({ msg, type });

  const parsedAmt = Number(amount);
  const hasAmount = amount !== "" && !isNaN(parsedAmt) && parsedAmt > 0;

  const validate = (): string | null => {
    if (!donorName.trim()) return "Please enter your name";
    if (!contact.trim()) return "Please enter your email or phone so we can send a receipt";
    if (!hasAmount) return "Enter a valid donation amount";
    return null;
  };

  const handleDonate = async () => {
    const err = validate();
    if (err) {
      showToast(err, "error");
      return;
    }
    if (loading) return;

    setLoading(true);
    showToast("Setting up your donation…", "info");

    try {
      // 1. Create a real Razorpay order for the amount the donor typed in.
      const orderRes = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.round(parsedAmt * 100) }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error ?? "Could not start payment");

      const orderId = orderData.orderId;

      if (!scriptReadyRef.current || !window.Razorpay) {
        throw new Error("Payment widget is still loading — please try again in a moment.");
      }

      // 2. Open the real Razorpay checkout widget for this order.
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: Math.round(parsedAmt * 100),
        currency: "INR",
        name: ngoName ? `Donation — ${ngoName}` : "Donation",
        description: purpose || "Donation",
        order_id: orderId,
        prefill: {
          name: donorName,
          contact: contact.match(/^[\d+()\-\s]+$/) ? contact : undefined,
          email: contact.includes("@") ? contact : undefined,
        },
        theme: { color: "#6938ef" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // 3. Verify the signature server-side and record the donation.
            const verifyRes = await fetch("/api/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderCreationId: orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
                donorName,
                amount: parsedAmt,
                purpose,
                contact,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.isOk) {
              setSuccess({ amount: parsedAmt });
              showToast(`Payment of ${fmtAmount(parsedAmt)} successful! 🎉`, "success");
            } else {
              showToast(verifyData.message ?? "Payment verification failed", "error");
            }
          } catch {
            showToast("Payment succeeded but verification failed — please contact us.", "error");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", (response: { error: { description: string } }) => {
        showToast(response.error.description, "error");
        setLoading(false);
      });
      paymentObject.open();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Payment failed", "error");
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSuccess(null);
    setDonorName("");
    setContact("");
    setAmount("");
    setPurpose(ngoName ? `Donation for ${ngoName}` : "");
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#171f2e] dark:to-[#1e293b] py-16 -mt-10">
      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => {
          scriptReadyRef.current = true;
        }}
      />

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-60 h-60 bg-pink-400/10 rounded-full blur-3xl animate-bounce"></div>
      </div>

      <div className="wrapper relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-14 animate-fade-in">
          <span className="inline-block select-none px-4 py-1 mb-4 text-sm font-semibold text-indigo-600 bg-indigo-100 rounded-full">
            {ngoName ? `Supporting ${ngoName}` : "Give Support for ASN"}
          </span>
          <h2 className="text-2xl md:text-4xl select-none font-extrabold text-gray-900 dark:text-white mb-5">
            Small Donations,
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {" "}Big Impact
            </span>
          </h2>
          <p className="text-base md:text-lg select-none text-gray-600 dark:text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Your contribution helps provide education, study materials,
            scholarships, and brighter opportunities for deserving students.
            Every donation creates lasting change.
          </p>
        </div>

        <div className="flex justify-center w-full gap-8 max-w-2xl mx-auto">
          <div className="w-full backdrop-blur-xl bg-white/80 dark:bg-white/5 border border-white/20 rounded-3xl p-6 sm:p-10 md:p-16 shadow-2xl hover:-translate-y-2 transition-all duration-500">
            {success ? (
              <div className="text-center py-6 animate-fade-in">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
                  ✅
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Thank you for your donation!
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  Your contribution of{" "}
                  <span className="font-semibold text-indigo-600">{fmtAmount(success.amount)}</span>{" "}
                  has been recorded. A confirmation has been sent to {contact}.
                </p>
                <button
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] transition-all"
                >
                  Make another donation
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-4">
                  Your Details
                </p>

                <label className="block text-sm font-medium text-gray-600 mb-2">Your Name</label>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all mb-5"
                />

                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Email or Phone (for your receipt)
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all mb-5"
                />

                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mt-2 mb-4">
                  Donation Details
                </p>

                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Donation Amount (₹)
                </label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                        Number(amount) === preset
                          ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent shadow-lg"
                          : "bg-white dark:bg-white/5 border-gray-200 hover:border-indigo-400"
                      }`}
                    >
                      ₹{preset}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  placeholder="Or enter a custom amount"
                  className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all mb-5"
                />

                <label className="block text-sm font-medium text-gray-600 mb-2">Purpose</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Education Support Donation"
                  className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all"
                />

                <button
                  onClick={handleDonate}
                  disabled={loading}
                  className="mt-8 w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:scale-[1.02] hover:shadow-2xl active:scale-100 transition-all duration-300 flex justify-center items-center gap-2 overflow-hidden disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="w-5 text-sm opacity-90 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : hasAmount ? (
                    `Donate ${fmtAmount(parsedAmt)}`
                  ) : (
                    "Donate Now"
                  )}
                </button>
                <p className="mt-4 text-center text-xs text-gray-400">
                  Payments are processed securely by Razorpay.
                </p>
              </>
            )}
          </div>
        </div>

        <Toast toast={toast} onDone={useCallback(() => setToast(null), [])} />
      </div>
    </section>
  );
}

export default function PricingSection() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <DonationForm />
    </Suspense>
  );
}
