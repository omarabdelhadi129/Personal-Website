export const experiences = [
  {
    company: "Canadian Space Division (DND)",
    role: "Software Developer",
    dates: "Jan 2024 – Present",
    summary:
      "I build tools that turn satellite data into orbital maps and dashboards for mission teams.",
    points: [
      "I build and maintain Spring Boot microservices and scheduled jobs that bring together satellite data from multiple sources every day.",
      "I turn that data into interactive orbital maps and dashboards with React and TypeScript so teams can explore satellite paths and track operational metrics.",
      "I write JUnit tests for the Java services and Vitest tests for the interface to catch regressions before a release.",
      "I automate deployments to Azure and Tanzu so changes ship consistently across environments.",
    ],
    stack: ["Java", "Spring Boot", "React", "TypeScript", "Azure", "Tanzu"],
  },
  {
    company: "Barracuda Networks",
    role: "Software Engineering Intern",
    dates: "Sep 2022 – Aug 2023",
    summary: "I built software to help IT teams monitor and manage devices remotely.",
    points: [
      "I built a Windows agent in C# that collected hardware details, installed software information and performance metrics for remote monitoring.",
      "I added features to .NET microservices and REST APIs, fixed production issues and connected the APIs to React components used by IT teams.",
      "I monitored services in AWS and added automated code scans, quality checks and package licence checks to our delivery pipelines.",
    ],
    stack: ["C#", ".NET", "React", "AWS"],
  },
  {
    company: "Getit Local Technologies",
    role: "Web Developer Intern",
    dates: "May 2022 – Aug 2022",
    summary: "I worked on the web, iOS and Android apps and the APIs behind them.",
    points: [
      "I built features for the iOS and Android apps in React Native and improved the performance of React components on the web.",
      "I developed REST APIs in Node.js to connect the apps to backend services.",
      "I designed and tuned MongoDB queries to keep requests fast as the amount of data grew.",
    ],
    stack: ["React", "React Native", "Node.js", "MongoDB"],
  },
  {
    company: "Carleton University",
    role: "Teaching Assistant",
    dates: "Jun 2021 – Dec 2024",
    summary: "I helped students learn to write and debug their own code.",
    points: [
      "I guided students through debugging and software design in Python, JavaScript and Java labs.",
      "I led weekly workshops and office hours, then worked with professors to improve course materials and the structure of the labs.",
    ],
    stack: ["Python", "JavaScript", "Java"],
  },
];
