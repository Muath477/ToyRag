import { useEffect, useRef, type RefObject } from "react";
import type { ServerMessage } from "../chat/serverMessages";

const RECONNECT_DELAY = 1500;
const SESSION_ENDED = 4401;

type SocketEvents = { onMessage: (message: ServerMessage) => void; onDrop: () => void };

function socketAddress() {
  const scheme = window.location.protocol === "https:" ? "wss" : "ws";
  return `${scheme}://${window.location.host}/ws/chat`;
}

function dropSocket(socket: RefObject<WebSocket | null>) {
  const old = socket.current;
  if (!old) return;
  old.onmessage = null;
  old.onclose = null;
  old.close();
}

function openSocket(socket: RefObject<WebSocket | null>, latest: RefObject<SocketEvents>) {
  const next = new WebSocket(socketAddress());
  next.onmessage = (event) => latest.current.onMessage(JSON.parse(event.data));
  next.onclose = (event) => {
    if (event.code === SESSION_ENDED) return window.location.assign("/login");
    latest.current.onDrop();
    setTimeout(() => {
      if (socket.current === next) openSocket(socket, latest);
    }, RECONNECT_DELAY);
  };
  socket.current = next;
}

export function useChatSocket(events: SocketEvents) {
  const socket = useRef<WebSocket | null>(null);
  const latest = useRef(events);
  useEffect(() => {
    latest.current = events;
  });
  useEffect(() => {
    openSocket(socket, latest);
    return () => {
      dropSocket(socket);
      socket.current = null;
    };
  }, []);
  const restart = () => {
    dropSocket(socket);
    openSocket(socket, latest);
  };
  return { socket, restart };
}

export function sendOnSocket(socket: WebSocket | null, payload: object) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  socket.send(JSON.stringify(payload));
  return true;
}
