import canny from "../assets/projects/canny.png";
import aed from "../assets/projects/aed.png";
import server from "../assets/projects/tcp.png";
import { links } from "./links";

export const projects = [
  {
    name: "Canny Edge Detector",
    summary: "Find the outlines of OA-01 in an interactive computer vision demo.",
    description:
      "I implemented Canny edge detection in Python, then built this browser demo. Drag the divider across OA-01 and raise the threshold to filter out faint edges.",
    stack: ["Python", "OpenCV", "Jupyter"],
    url: `${links.github}/Edge-Detector`,
    image: canny,
    demo: "edges",
  },
  {
    name: "AED Simulator",
    summary: "An interactive simulation of a defibrillator with real-time CPR feedback.",
    description:
      "I used Qt signals and slots to keep the display and voice prompts in sync as the simulated device changes state. Test cases let you see how it responds to a low battery or weak compressions.",
    stack: ["C++", "Qt", "Multithreading"],
    url: `${links.github}/AED-Simmiluation-QT`,
    image: aed,
  },
  {
    name: "Pokémon Search Server",
    summary: "A multithreaded server for searching Pokémon by type.",
    description:
      "I wrote both the client and server in C. The client sends a search over a socket, and the server hands it to a worker thread. You can save matches to a file and check how many searches you’ve run.",
    stack: ["C", "Sockets", "POSIX threads"],
    url: `${links.github}/Pokemon-TCP-server`,
    image: server,
  },
];
