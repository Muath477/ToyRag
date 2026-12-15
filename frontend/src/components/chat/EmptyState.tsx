import RecentChats from "./RecentChats";

export default function EmptyState({ onOpen }: { onOpen: (chatId: number) => void }) {
  return (
    <div id="empty-state" className="empty-state">
      <img src="/static/brand/toyrag-mark.svg" width="56" height="56" alt="" />
      <h1>وش نبني اليوم؟</h1>
      <p>
        اكتب <code dir="ltr">/</code> لسكل، <code dir="ltr">@</code> لوكيل أو أكثر، و<code dir="ltr">#</code> لورك فلو.
      </p>
      <RecentChats onOpen={onOpen} />
    </div>
  );
}
