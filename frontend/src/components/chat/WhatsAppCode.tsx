import { useWhatsAppLogin } from "../../hooks/useWhatsAppLogin";

export default function WhatsAppCode({ link }: { link: boolean }) {
  const shown = useWhatsAppLogin(link);
  return (
    <figure className="whatsapp-code">
      {shown.picture && <img src={shown.picture} alt="كود QR لربط الواتساب" width="220" height="220" />}
      <figcaption>{shown.caption}</figcaption>
    </figure>
  );
}
