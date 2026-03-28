import { ref, onUnmounted } from "vue";

export function useCountdown() {
  const countdown = ref(0);
  const isRunning = ref(false);
  let timer = null;

  function start(seconds, onExpire) {
    stop();
    countdown.value = seconds;
    isRunning.value = true;
    timer = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0) {
        stop();
        onExpire?.();
      }
    }, 1000);
  }

  function stop() {
    clearInterval(timer);
    isRunning.value = false;
    countdown.value = 0;
  }

  onUnmounted(stop);

  return { countdown, isRunning, start, stop };
}
