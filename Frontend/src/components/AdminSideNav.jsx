import { SideNavigation } from "@cloudscape-design/components";

import { useState } from "react";

export default function AdminSideNav({ active, onChange }) {
  const [hovered, setHovered] = useState(null);

  const items = [
    { id: "books", icon: "📚", label: "All Books" },
    { id: "rent-records", icon: "📋", label: "Rent Records" },
    { id: "members", icon: "👥", label: "Members" }
  ];

  return (
    <div
      style={{
        width: "40px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "26px"
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => onChange(item.id)}
          onMouseEnter={() => setHovered(item.id)}
          onMouseLeave={() => setHovered(null)}
          style={{
            position: "relative",
            cursor: "pointer"
          }}
        >
        
          <div
            style={{
              fontSize: "26px",
              opacity: active === item.id ? 1 : 0.6,
              transform: active === item.id ? "scale(1.1)" : "scale(1)",
              transition: "0.2s"
            }}
          >
            {item.icon}
          </div>

    
          {hovered === item.id && (
            <div
              style={{
                position: "absolute",
                left: "46px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "#232f3e",
                color: "#fff",
                padding: "6px 10px",
                borderRadius: "4px",
                fontSize: "13px",
                whiteSpace: "nowrap",
                pointerEvents: "none",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                zIndex: 999
              }}
            >
              {item.label}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

