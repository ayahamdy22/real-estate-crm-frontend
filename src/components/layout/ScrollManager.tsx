import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map<string, number>();

export default function ScrollManager() {
  const { key, pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const prevKeyRef = useRef<string>(key);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // حفظ مكان الـ scroll الحالي باستمرار للمفتاح الحالي
  useEffect(() => {
    const saveCurrentPosition = () => {
      scrollPositions.set(key, window.scrollY);
    };

    window.addEventListener("scroll", saveCurrentPosition, { passive: true });
    return () => {
      saveCurrentPosition();
      window.removeEventListener("scroll", saveCurrentPosition);
    };
  }, [key]);

  // تطبيق السلوك عند تغيّر الصفحة
  useEffect(() => {
    const isSameLocationKey = prevKeyRef.current === key;
    prevKeyRef.current = key;

    if (isSameLocationKey) return;

    if (navigationType === "POP") {
      const savedY = scrollPositions.get(key);
      if (typeof savedY === "number") {
        requestAnimationFrame(() => {
          window.scrollTo({
            top: savedY,
            left: 0,
            behavior: "instant" as ScrollBehavior,
          });
        });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [key, pathname, search, navigationType]);

  return null;
}
