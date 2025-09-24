import React, { useEffect } from "react";
import { useState } from "react";
import img1 from '/images/onlinebankingimg.jpg'
import img2 from '/images/personalloanimg.avif'
import img3 from '/images/mortgageimg.jpeg'
import img4 from '/images/buisinessloanimg.jpg'
import img5 from '/images/educationloanimg.webp'
import img6 from '/images/homeloanimg.avif'
import img7 from '/images/odccimg.webp'
import img8 from '/images/lcbgimg.jpeg'
import icon1 from '/images/onlinebankicon.png'
import icon2 from '/images/personalloanicon.png'
import icon3 from '/images/financialbonusicon.png'
import icon4 from '/images/businessloanicon.png'
import icon5 from '/images/educationicon.png'
import icon6 from '/images/houseicon.png'
import ServiceBanner from "./ServiceBanner";
import Banks from "../Banks";
import { motion } from "framer-motion";

const tabsList = [
  // { tabId: "ONLINE BANKING & LOANS", displayText: " Banking & Loans" },
  { tabId: "Personal Loan & Funding", displayText: "Personal Loans" },
  { tabId: "Mortgage Loans", displayText: "Mortgage Loans" },
  { tabId: "Financial & Business Loans", displayText: "Business Loans" },
  { tabId: "Education Loans", displayText: "Education Loans" },
  { tabId: "Home Loans", displayText: "Home Loans" },
  {tabId: "OD/CC",displayText:'Over Draft / Cash Credit Facility'},
  {tabId: "LC BG SBLC",displayText:'Letter of credit / Bank Guarantee / Standby Letter of Credit'}
];

const projectsList = [
  // {
  //   projectId: 0,
  //   category: "ONLINE BANKING & LOANS",
  //   imageURL: img1,
  //   title: "ONLINE BANKING & LOANS",
  //   description:
  //     "Convenience at Your Fingertips: Manage accounts, transfer funds, and pay bills anytime, anywhere.Fast and Secure Loans: Apply online with quick approvals and flexible repayment options.Personalized Services: Tailored banking solutions to meet your financial goals effortlessly,Personal loans provide quick access to funds for various needs, including emergencies, education, or weddings. These loans are unsecured, meaning no collateral is required. Flexible repayment options make them convenient for different financial situations. Competitive interest rates and fast approvals make personal loans a popular choice. Tailored funding options ensure you can meet your financial goals with ease.Personal loans provide quick access to funds for various needs, including emergencies, education, or weddings. These loans are unsecured, meaning no collateral is required. Flexible repayment options make them convenient for different financial situations. Competitive interest rates and fast approvals make personal loans a popular choice. ",
  //     icons:icon1
  // },
  {
    projectId: 1,
    category: "Personal Loan & Funding",
    imageURL: img2,
    title: "Personal Loans: Flexible Solutions for Your Financial Needs",
    description: "At chakra financial services, we understand that life is full of unexpected expenses, and sometimes you need a little extra financial support. Our personal loans are designed to provide fast, flexible solutions to help you meet your goals, whether you're consolidating debt, covering medical expenses, making home improvements, or planning a major purchase..",
    icons:icon2
  },
  {
    projectId: 2,
    category: "Mortgage Loans",
    imageURL: img3,
    title: "Mortgage Loans: Make Your Homeownership Dream a Reality",
    description:
      "At  Chakra Financial Services, we understand that purchasing a home is one of life’s most significant milestones. Our mortgage loan solutions are designed to make the process simple and affordable, whether you’re buying your first home, moving into a larger space, or refinancing an existing property. With competitive rates, flexible options, and expert support, we’re here to help you every step of the way.",
      icons:icon3
  },
  {
    projectId: 3,
    category: "Financial & Business Loans",
    imageURL: img4,
    title: "Business Loans: Fuel Your Growth and Achieve Success",
    description: "At chakra financial services we believe that every business deserves the opportunity to thrive. Our business loans are designed to help you achieve your goals, whether you're looking to expand operations, purchase new equipment, increase working capital, or fund new opportunities.",
    icons:icon4
  },
  {
    projectId: 4,
    category: "Education Loans",
    imageURL: img5,
    title: "Education Loans: Invest in Your Future",
    description:
      "At Chakra Financial Services, we understand that education is one of the most valuable investments you can make. Our education loans are designed to provide financial support for students and parents, making it easier to pursue higher education, specialized courses, or vocational training without the burden of financial constraints",
      icons:icon5
  },
  {
    projectId: 5,
    category: "Home Loans",
    imageURL: img6,
    title: "Home Loans: Your Dream Home Is Within Reach",
    description:
      "At Chakra Financial Services, we’re committed to helping you turn your dream of homeownership into a reality. Whether you're buying your first home, upgrading to a bigger space, or refinancing your current mortgage, our home loan solutions are designed to fit your lifestyle and financial goals.",
      icons:icon6
  },
  {
    projectId: 6,
    category: "OD/CC",
    imageURL: img7,
    title: "Overdraft/ cash credit  Facility: Flexible Funds When You Need Them",
    description:
      "At Chakra Financial Services, we understand that businesses and individuals occasionally need extra funds to manage day-to-day expenses or deal with unexpected shortfalls. Our overdraft facility gives you access to additional funds beyond your account balance, providing a reliable financial safety net to cover short-term cash flow gaps.",
      icons:icon6
  },
  {
    projectId:7,
    category:"LC BG SBLC",
    imageURL:img8,
    title:"LC/BG/SBLC Facilities: Secure and Support Your Business Transactions",
    description:"At Chakra Financial Services , we understand the importance of trust and security in business transactions. Our Letter of Credit (LC), Bank Guarantee (BG), and Standby Letter of Credit (SBLC) facilities provide the financial backing you need to ensure smooth and secure domestic and international trade. These instruments are designed to offer peace of mind to both buyers and sellers by ensuring the fulfillment of contractual obligations."

  }

];

const ServicesPage = () => {
  
  const [activeTabId, setActiveTabId] = useState(tabsList[0].tabId);
  const [filteredProjects, setFilteredProjects] = useState([]);


  useEffect(() => {
    const filtered = projectsList.filter(
      (eachProjectDetails) => eachProjectDetails.category === activeTabId
    );
    setFilteredProjects(filtered);
  }, [activeTabId]);

  const onSetActiveTabId = (tabValue) => {
    setActiveTabId(tabValue);
  };

  return (
    <>
    <ServiceBanner/>

    <div className="my-20 mx-10 md:mx-20 lg:mx-40   ">
      <div className="text-center mb-8">

        <h2 className="text-2xl sm:text-4xl font-bold mb-6 text-pink-600">
          Our Services
        </h2>
        <h3 className="text-gray-500 text-lg">
          We, Financial services encompass a wide range of offerings that help individuals, businesses, and organizations manage their finances effectively. These services are provided by institutions such as banks, credit unions, insurance companies, investment firms, and fintech companies.
        </h3>
      </div>

                                                        
                                                    {/* mobile view  */}

      <ul className="flex justify-center md:hidden gap-2 flex-wrap">
        {tabsList.map((tabDetails) => {
          const selected = activeTabId === tabDetails.tabId;
          const selectedColor = selected ? "bg-orange-600 text-white" : "";
          return (
            <li key={tabDetails.tabId} className="">
              <button
                className={`${selectedColor} duration-300 border-2 border-pink-500 text-gray-400 text-md lg:text-lg  border-gray-4 px-4 py-2 rounded-full `}
                onClick={() => onSetActiveTabId(tabDetails.tabId)}
              >
                {tabDetails.displayText}
              </button>
            </li>
          );
        })}
      </ul>

        <ul className="flex md:hidden gap-6 mt-8 duration-500 flex-wrap mx-auto ">
          {filteredProjects.map((projectDetails) => (
            <li key={projectDetails.projectId} className="duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="flex justify-center items-center">
                    <img src={projectDetails.imageURL} alt="" className=" rounded-2xl " />
                </div>
                <motion.div initial={{opacity:0, scale: 0}}
                            whileInView={{opacity:1 , scale:1}}
                            transition={{duration: 0.5}} className="text-center">
                    {/* <img src={projectDetails.icons} alt="" className="w-20 mx-auto" /> */}
                    <p className="my-5 text-orange-500 text-2xl font-semibold">{projectDetails.title}</p>
                    <p className="my-5 md:text-lg text-gray-500">{projectDetails.description}</p>
                </motion.div>
              </div>
            </li>
          ))}
        </ul>


                                        {/* md and large screens  */}

    
        <div className=" md:block hidden text-center mx-auto">
            <div className="lg:flex  md:space-x-10 lg:space-x-40 ">
                <div className=" ">
                <p className=" text-pink-500 text-2xl font-semibold mb-5">The Services We Provide </p>
                <ul className=" gap-2 flex-wrap md:flex justify-center lg:flex-col items-center  my-10  ">
        {tabsList.map((tabDetails) => {
          const selected = activeTabId === tabDetails.tabId;
          const selectedColor = selected ? "bg-orange-600 text-white" : "";
          return (
            <div className="flex justify-between">
              <li key={tabDetails.tabId} className="my-2">
              <button
                className={`${selectedColor} duration-300 border-2 border-dashed border-pink-500 text-gray-400 text-md lg:text-lg  px-4 py-2 rounded-full `}
                onClick={() => onSetActiveTabId(tabDetails.tabId)}
              >
                {tabDetails.displayText}
              </button>
            </li>

            </div>
            );
        })}
            </ul>
                </div>
                <motion.div initial={{opacity:0, scale: 0}}
                            whileInView={{opacity:1 , scale:1}}
                            transition={{duration: 0.5}} className="flex justify-center items-center">
                    {filteredProjects.map((x)=>{
                        return (
                            <motion.div initial={{opacity:0, scale: 0}}
                            whileInView={{opacity:1 , scale:1}}
                            transition={{duration: 0.5}}  >
                                <img src={x.imageURL} alt="" className="flex justify-center items-centerw-[550px] h-[50vh] rounded-3xl duration-75 animate-pulse" />
                            </motion.div>
                        )
                    })}
                </motion.div>
            </div>

                    {/*services details  */}
          <div>
          <ul className="gap-6 mt-8 duration-500 flex-wrap mx-auto ">
          {filteredProjects.map((projectDetails) => (
            <li key={projectDetails.projectId} className="duration-300">
                <motion.div initial={{opacity: 0, translateX:'-70%'}}
                            whileInView={{opacity: 1, translateX: 0}}
                            transition={{duration:1}}className=" ">
                    <p className="text-2xl mb-5 text-pink-500 font-semibold">{projectDetails.title}</p>
                    <p className="my-5 md:text-lg text-gray-500">{projectDetails.description}</p>
                </motion.div>
            </li>
          ))}
        </ul>
          </div>
        </div>
    </div>
    <Banks/>
    </>

  );
};

export default ServicesPage;