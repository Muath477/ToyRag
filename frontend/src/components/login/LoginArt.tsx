import ArtLinks from "./ArtLinks";
import ArtShapes from "./ArtShapes";

export default function LoginArt() {
  return (
    <section className="login-art" aria-label="عن Toyrag">
      <ArtShapes />
      <div className="art-middle">
        <img src="/static/brand/toyrag-mark.svg" alt="" width="96" height="96" />
        <p>محادثاتك وملفاتك محفوظة على جهازك، وما تطلع إلا لموديل أو أداة تختارها.</p>
      </div>
      <ArtLinks />
    </section>
  );
}
