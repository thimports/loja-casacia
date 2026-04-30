import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCheckout } from "@/contexts/CheckoutContext";
import { toast } from "sonner";

const TIMER_STORAGE_KEY = "announcement_timer_end";
const TIMER_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

export const AnnouncementBar = () => {
  const { applyCoupon, couponCode } = useCheckout();
  const [timeLeft, setTimeLeft] = useState(() => {
    const storedEndTime = localStorage.getItem(TIMER_STORAGE_KEY);
    if (storedEndTime) {
      const remaining = Math.max(0, Math.floor((parseInt(storedEndTime) - Date.now()) / 1000));
      return remaining;
    }
    const endTime = Date.now() + TIMER_DURATION;
    localStorage.setItem(TIMER_STORAGE_KEY, endTime.toString());
    return TIMER_DURATION / 1000;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const storedEndTime = localStorage.getItem(TIMER_STORAGE_KEY);
      if (storedEndTime) {
        const remaining = Math.max(0, Math.floor((parseInt(storedEndTime) - Date.now()) / 1000));
        setTimeLeft(remaining);
        if (remaining <= 0) {
          const newEndTime = Date.now() + TIMER_DURATION;
          localStorage.setItem(TIMER_STORAGE_KEY, newEndTime.toString());
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const formatTime = (num: number) => String(num).padStart(2, "0");

  const handleApplyCoupon = () => {
    if (couponCode === "VERAO5") {
      toast.info("Cupom já aplicado!");
      return;
    }
    const success = applyCoupon("VERAO5");
    if (success) {
      toast.success("Cupom VERAO5 aplicado! 5% de desconto");
    }
  };

  return (
    <div className="bg-[#7B8BB2] text-white py-2 px-3">
      {/* Main promo text */}
      <div className="text-center">
        <p className="text-xs font-light tracking-wide">
          tic-tac: 70% + 5% extra no verão
        </p>
      </div>

      {/* Timer and coupon section - centered */}
      <div className="flex items-center justify-center gap-4 mt-1.5">
        {/* Countdown Timer */}
        <div className="flex items-center gap-0.5 text-white text-xs">
          <span className="font-light">{formatTime(hours)}</span>
          <span className="opacity-60 text-[8px]">h</span>
          <span className="mx-0.5">:</span>
          <span className="font-light">{formatTime(minutes)}</span>
          <span className="opacity-60 text-[8px]">m</span>
          <span className="mx-0.5">:</span>
          <span className="font-light">{formatTime(seconds)}</span>
          <span className="opacity-60 text-[8px]">s</span>
        </div>

        <span className="opacity-40">|</span>

        {/* Coupon section */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] opacity-80">cupom</span>
          <span className="text-xs font-medium tracking-wider">VERAO5</span>
          <button
            onClick={handleApplyCoupon}
            disabled={couponCode === "VERAO5"}
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
              couponCode === "VERAO5"
                ? "bg-white/50 text-[#7B8BB2] cursor-not-allowed"
                : "bg-white text-[#7B8BB2] hover:bg-white/90"
            }`}
          >
            {couponCode === "VERAO5" ? "aplicado" : "aplicar"}
          </button>
        </div>
      </div>
    </div>
  );
};
