import { useEffect, useRef, type RefObject } from "react";
import type { ServerMessage } from "../chat/serverMessages";

const RECONNECT_DELAY = 1500;

type SocketEvents = { onMessage: (message: ServerMessage) => void; onDrop: () => void };

function socketAddress() {
  const scheme = window.location.protocol === "https:" ? "wss" : "ws";
  return `${scheme}://${window.location.host}/ws/chat`;
}

function keepSocketOpen(socket: RefObject<WebSocket | null>, latest: RefObject<SocketEvents>) {
  let stopped = false;
  const open = () => {
    const next = new WebSocket(socketAddress());
    next.onmessage = (event) => latest.current.onMessage(JSON.parse(event.data));
    next.onclose = () => {
      if (stopped) return;
      latest.current.onDrop();
      setTimeout(open, RECONNECT_DELAY);
    };
    socket.current = next;
  };
  open();
  return () => {
    stopped = true;
    socket.current?.close();
  };
}

export function useChatSocket(events: SocketEvents) {
  const socket = useRef<WebSocket | null>(null);
  const latest = useRef(events);
  useEffect(() => {
    latest.current = events;
  });
  useEffect(() => keepSocketOpen(socket, latest), []);
  return socket;
}

export function sendOnSocket(socket: WebSocket | null, payload: object) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  socket.send(JSON.stringify(payload));
  return true;
}
