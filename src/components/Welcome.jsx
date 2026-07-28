import helloRobot from "../assets/hello-robot.gif";

export default function Welcome(props) {
  return (
    <div className="welcome-section">
      <div className="welcome-img-container">
        <img className="welcome-img" src={helloRobot} />
      </div>

      <h1 className="welcome-title">Welcome to Chef Gemini</h1>
      <p className="welcome-text">
        Discover delicious recipes using the ingredients you already have.
        Simply add what's in your kitchen, and Chef Gemini will create a
        complete recipe with estimated ingredient quantities, easy-to-follow
        instructions, and helpful cooking tips. Whether you're cooking a quick
        meal or trying to use up leftovers, your next favorite dish is just a
        few ingredients away.
      </p>
      <button onClick={props.showContent} className="get-started-btn">
        Get Started
      </button>
    </div>
  );
}
