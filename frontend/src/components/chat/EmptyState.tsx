import RecentChats from "./RecentChats";

export default function EmptyState() {
  return (
    <div id="empty-state" className="empty-state">
      <img src="/static/brand/toyrag-mark.svg" width="56" height="56" alt="" />
      <h1>وش نبني اليوم؟</h1>
      <p>
        اكتب <code dir="ltr">/</code> لسكل، <code dir="ltr">@</code> لوكيل، <code dir="ltr">#</code> لورك فلو، و<code dir="ltr">&</code> لتستدعي محادثة ثانية.
      </p>
      <RecentChats />
    </div>
  );
}
