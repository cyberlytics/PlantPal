import React from "react";
import "./NavBox.css";

const NavBox:React.FC = () => {
  return (
    <div id="navBox" className="left basicPadding">
        <h2>
            <span className="black">PLANT</span><span className="green">PAL</span>
        </h2>
        <h2>Dein Garten:</h2>

        <div className="beetButton">Hochbeet</div>
        <div className="beetButton">Wanne</div>
    </div>
  );
};

export default NavBox;