import { ImageResponse } from "next/og";

export const size = {
  width: 192,
  height: 192,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F766E",
          borderRadius: 40,
          color: "#FFFFFF",
          fontSize: 84,
          fontWeight: 700,
          fontFamily: "monospace",
          letterSpacing: "-2px",
        }}
      >
        CK
      </div>
    ),
    { ...size }
  );
}
