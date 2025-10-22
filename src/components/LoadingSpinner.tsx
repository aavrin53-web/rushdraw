import { PulseLoader } from "react-spinners";

export default function LoadingSpinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
      <PulseLoader color="#ffffff" size={10} />
    </div>
  );
}