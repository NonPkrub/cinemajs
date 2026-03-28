import { onUnmounted } from "vue";
import { useSeatsStore } from "../stores/seats.js";

export function useWebSocket(showtimeId) {
  const seatsStore = useSeatsStore();
  let ws = null;

  function connect() {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    ws = new WebSocket(
      `${proto}://${location.host}/api/showtimes/${showtimeId}/ws`,
    );

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.seatId && data.status) {
        seatsStore.updateSeatStatus(data.seatId, data.status);
      }
    };

    ws.onclose = () => {
      setTimeout(connect, 2000); // auto-reconnect
    };
  }

  function disconnect() {
    ws?.close();
  }

  onUnmounted(disconnect);

  return { connect, disconnect };
}
