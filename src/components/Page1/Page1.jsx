import { useState } from "react";
import Header from "../Header";
import Welcome from "../Welcome";
import MainContent from "./MainContent";
import "./Page1.css";

export default function Page1() {
  const [show, setShow] = useState(false);
  function showContent() {
    setShow(true);
  }
  return (
    <>
      <Header />

      {show ? <MainContent /> : <Welcome showContent={showContent} />}
    </>
  );
}
