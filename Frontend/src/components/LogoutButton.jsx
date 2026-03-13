import { Button } from "@cloudscape-design/components";
import { useNavigate } from "react-router-dom";
import "./logout.css";

export default function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <Button
      variant="link"
      onClick={handleLogout}
      className="logout-btn"
    >
      Logout
    </Button>
  );
}
