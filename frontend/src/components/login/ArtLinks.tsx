const OWNER_LINKS = [
  { name: "LinkedIn", address: "https://www.linkedin.com/in/muath-al-mutairi-5211a0361/", icon: "/static/brand/linkedin.png" },
  { name: "GitHub", address: "https://github.com/Muath477", icon: "/static/brand/github.png" },
];

export default function ArtLinks() {
  return (
    <div className="art-links">
      {OWNER_LINKS.map((link) => (
        <a key={link.name} href={link.address} target="_blank" rel="noopener noreferrer">
          <img src={link.icon} alt="" width="16" height="16" />{link.name}
        </a>
      ))}
    </div>
  );
}
