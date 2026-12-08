import { Navigate,Route,Routes } from "react-router-dom";
import { SiteLayout } from "./components/SiteLayout";
import { HomePage } from "./pages/HomePage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ShopApplicationsPage } from "./pages/ShopApplicationsPage";
import { ShopRegistrationPage } from "./pages/ShopRegistrationPage";

export default function App(){return <Routes><Route element={<SiteLayout/>}>
  <Route path="/" element={<HomePage/>}/>
  <Route path="/shops" element={<PlaceholderPage title="Find Xerox shops" description="Nearby shop discovery, filters, pricing and map results will be implemented in a later module."/>}/>
  <Route path="/login" element={<AuthPage/>}/>
  <Route path="/dashboard" element={<DashboardPage/>}/>
  <Route path="/admin/shop-applications" element={<ShopApplicationsPage/>}/>
  <Route path="/register-shop" element={<ShopRegistrationPage/>}/>
  <Route path="/how-it-works" element={<PlaceholderPage title="How XeroxMate works" description="Upload your document, choose a shop, select print settings and collect when it is ready."/>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/>
</Route></Routes>;}
