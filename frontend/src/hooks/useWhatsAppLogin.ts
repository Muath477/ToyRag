import { useEffect, useState } from "react";
import { callServer } from "../asks/askTools";

const CHECK_EVERY_MS = 3000;
const CHECK_LIMIT = 60;
const TOO_LATE = "طوّل الربط وانتهى الكود. اكتب: اربط الواتساب، ويطلع لك كود جديد.";
const SCAN_STEPS = "افتح واتساب في جوالك، ثم الأجهزة المرتبطة، ثم ربط جهاز، وامسح الكود.";

type Login = { connected?: boolean; code?: string };
type Shown = { caption: string; picture: string };
type Show = (change: (old: Shown) => Shown) => void;

function showLogin(login: Login, show: Show) {
  if (login.connected) {
    show(() => ({ caption: "انربط الواتساب.", picture: "" }));
    return true;
  }
  if (login.code) show((old) => (old.picture.endsWith(login.code!) ? old : { caption: SCAN_STEPS, picture: `/api/whatsapp/qr.svg?v=${Date.now()}&code=${login.code}` }));
  return false;
}

async function startLink(show: Show) {
  const result = await callServer("/api/whatsapp/connect", "POST");
  if (result.ok) return showLogin((result.answer.login || {}) as Login, show);
  const detail = typeof result.answer.detail === "string" ? result.answer.detail : "Toyrag ما رد";
  show(() => ({ caption: `ما قدرت أربط الواتساب: ${detail}`, picture: "" }));
  return true;
}

async function watchLogin(show: Show, stopped: () => boolean) {
  for (let left = CHECK_LIMIT; left >= 0 && !stopped(); left -= 1) {
    const result = await callServer("/api/whatsapp", "GET");
    if (result.ok && showLogin((result.answer.login || {}) as Login, show)) return;
    await new Promise((done) => setTimeout(done, CHECK_EVERY_MS));
  }
  show(() => ({ caption: TOO_LATE, picture: "" }));
}

export function useWhatsAppLogin(link: boolean) {
  const [shown, setShown] = useState<Shown>({ caption: "أجهّز كود الربط...", picture: "" });
  useEffect(() => {
    let stopped = false;
    const show: Show = (change) => !stopped && setShown(change);
    const begin = async () => {
      if (link && (await startLink(show))) return;
      await watchLogin(show, () => stopped);
    };
    begin();
    return () => {
      stopped = true;
    };
  }, [link]);
  return shown;
}
