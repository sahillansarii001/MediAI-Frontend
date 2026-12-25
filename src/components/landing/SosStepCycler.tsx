import { useState, useEffect } from "react";

export function SosStepCycler({ render }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setStepIndex((previous) => (previous + 1) % 4);
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return render(stepIndex);
}
