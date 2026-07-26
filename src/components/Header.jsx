import chefGeminiLogo from "../assets/chef-gemini-icon.png";

export default function Header() {
  return (
    <header className="header-section">
      <img
        src={chefGeminiLogo}
        alt="Chef Gemini Logo"
        className="header-icon"
      />
      <span className="header-title">Chef Gemini</span>
    </header>
  );
}
