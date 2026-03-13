import { useState, useEffect } from "react";
import {
  AppLayout,
  ContentLayout,
  Header
} from "@cloudscape-design/components";
import LogoutButton from "../components/LogoutButton";
import AdminSideNav from "../components/AdminSideNav";
import {
  BooksSection,
  RentRecordsSection,
  MembersSection
} from "../components/Sections";

export default function AdminDashboard() {
  const [section, setSection] = useState("books");
  useEffect(() => {
  const style = document.createElement("style");
  style.textContent = `
    .awsui-app-layout__mobile-toolbar,
    .awsui-app-layout__drawer-mobile-overlay,
    .awsui-app-layout__tools {
      display: none !important;
    }

    .awsui-app-layout__content {
      background: #f9f9f9 !important;
    }

    .awsui-app-layout__navigation,
    .awsui-side-navigation {
      width: 48px !important;
      min-width: 48px !important;
    }

    .awsui-side-navigation__header {
      display: none !important;
    }

    .awsui-side-navigation nav {
      padding: 0 !important;
    }

    .awsui-side-navigation__link {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      padding: 18px 0 !important;
    }

    .awsui-side-navigation__link span {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      width: 100% !important;
      font-size: 28px !important;
      line-height: 1 !important;
    }
      
  `;
  document.head.appendChild(style);
  return () => document.head.removeChild(style);
}, []);

  return (
 <AppLayout
  toolsHide
  navigationHide
  maxContentWidth={Number.MAX_VALUE}
  content={
    <div style={{ display: "flex", minHeight: "100vh" }}>
      
  <div
  style={{
    width: "48px",
    minWidth: "48px",
    background: "#ffffff",
    borderRight: "1px solid #e0e0e0",
    height: "100vh",
    paddingTop: "16px",
    marginRight: "10px"
  }}
>
  <AdminSideNav active={section} onChange={setSection} />
</div>

      <div
        style={{
          flex: 1,
          paddingLeft: "16px"                
        }}
      >
        <ContentLayout
  header={
    <div
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "16px 24px",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        color: "white"
      }}
    >
      <Header
        variant="h1"
        actions={<LogoutButton />}
      >
        <span style={{ color: "white" }}>
          Admin Dashboard
        </span>
      </Header>
    </div>
  }
 >
          {section === "books" && <BooksSection />}
          {section === "rent-records" && <RentRecordsSection />}
          {section === "members" && <MembersSection />}
        </ContentLayout>
      </div>

    </div>
  }
/>

  );
}