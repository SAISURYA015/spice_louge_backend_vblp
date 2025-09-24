import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./components/Login";
import RequireAuth from "./components/RequireAuth";

import Dashboard from "./pages/Dashboard";
import BrandUpload from "./pages/BrandUpload";
import Coorporation from "./pages/Coorporation";
import Gallery from "./pages/Gallery";
import OurLeaderShip from "./pages/OurLeaderShip";
import LogoUpload from "./pages/LogoUpload";
import HeadingLead from "./pages/HeadingLead";

import BrandWiseUploads from "./brands/BrandWiseUploads";
import BrandAbout from "./brands/BrandAbout";
import BrandWiseConsumer from "./brands/BrandWiseConsumer";
import BrandRoutes from "./brands/BrandRoutes";
import BrandFooters from "./brands/SpiceFooters";

import BusinessData from "./pages/BusinessData";
import BannersInfo from "./pages/BannersInfo";
import AboutBanners from "./pages/AboutBanners";
import FranchiseBanner from "./pages/FranchiseBanner";
import InvestorBanner from "./pages/InvestorBanner";
import Contact from "./pages/Contact";

import CorporateAddress from "./pages/CorporateAddress";

import AnnualReport from "./pages/AnnualReport";
import ShareholderReport from "./pages/ShareholderReport";
import FinancialReport from "./pages/FinancialReport";
import CorporateGovernance from "./pages/CorporateGovernance";
import News_Events from "./pages/News_Events";
import Mics_Files from "./pages/Mics_Files";
import OpenOffers from "./pages/OpenOffers";
import LiveStocks from "./pages/LiveStocks";
import Polacies from "./pages/Polacies";
//import Disclousure from './pages/Disclousure'
import Disclousure from "./pages/Disclousure";
import BrandWiseFooter from "./brands/BrandWiseFooter";
import SpiceFooters from "./brands/SpiceFooters";
import Vidoes from "./pages/Vidoes";
const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<Login />} />

    <Route element={<RequireAuth />}>
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/team-Leaders" element={<OurLeaderShip />} />
        {/* <Route path="/heading-Lead" element={<HeadingLead />} /> */}
        <Route path="/brand-upload" element={<BrandUpload />} />
        <Route path="/about-banners" element={<AboutBanners />} />
        <Route path="/franchise-banners" element={<FranchiseBanner />} />
        <Route path="/investor-banners" element={<InvestorBanner />} />
        <Route path="/contact-banners" element={<Contact />} />
        <Route path="/brand-wise-uploads" element={<BrandWiseUploads />} />
        <Route path="/brand-about" element={<BrandAbout />} />
        <Route path="/brand-wise-consumer" element={<BrandWiseConsumer />} />
        <Route path="/brand-routes" element={<BrandRoutes />} />
        <Route path="/brand-footer-images" element={<BrandWiseFooter />} />

        <Route path="/brand-footer" element={<BrandFooters />} />
        <Route path="/allbrands" element={<Coorporation />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="videos" element={<Vidoes />} />
        <Route path="/logo-upload" element={<LogoUpload />} />
        {/* <Route path="/business-data" element={<BusinessData />} /> */}
        <Route path="/sustain-banners" element={<BannersInfo />} />
        <Route path="/coorporate-address" element={<CorporateAddress />} />
        <Route path="/annual-report" element={<AnnualReport />} />
        <Route path="/financial-result" element={<FinancialReport />} />
        <Route path="/shareholder-result" element={<ShareholderReport />} />
        <Route path="/corporate-governance" element={<CorporateGovernance />} />
        <Route path="/corporate-policies" element={<Polacies />} />
        {/* <Route path= "/coorporate-disclousures" element={<Disclousures/>}/> */}
        <Route path="/corporate-disclousure" element={<Disclousure />} />
        <Route path="/news-events" element={<News_Events />} />
        <Route path="/mics-files" element={<Mics_Files />} />
        <Route path="/open-offer" element={<OpenOffers />} />
        <Route path="/live-stock-info" element={<LiveStocks />} />
        <Route path="/spice-footer" element={<SpiceFooters />} />
      </Route>
    </Route>
  </Routes>
);

export default App;
