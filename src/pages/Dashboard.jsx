import React, { useEffect, useState } from "react";

function Dashboard() {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimate(true), 100);
  }, []);

  const cards = [
    {
      title: "Count of Leadership",
      numbers: 9,
      coorporation: 3,
      bgColor: "bg-amber-100",
    },
    {
      title: "Team Collaboration",
      numbers: 12,
      coorporation: 5,
      bgColor: "bg-emerald-100",
    },
    {
      title: "Innovation Projects",
      numbers: 7,
      coorporation: 2,
      bgColor: "bg-sky-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <h1
        className={`text-3xl font-extrabold text-cyan-600 mb-8 transition-opacity duration-700 ${
          animate ? "opacity-100" : "opacity-0"
        }`}
      >
        Dashboard
      </h1> 

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => (
          <div 
            key={index}
            className={`${
              card.bgColor
            } p-6 rounded-xl shadow-md transform transition duration-500 ease-out  hover:shadow-xl hover:-translate-y-1 hover:scale-105 ${
              animate ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
            style={{
              transitionDelay: `${index * 150}ms`,
            }}
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              {card.title}
            </h2>
            <p className="text-gray-500 text-sm mb-3">
              Corporation Units: {card.coorporation}
            </p>
            <div className="text-4xl font-bold text-cyan-600">
              {card.numbers}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
