import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

const WOOD_BG = "#2a1f18";
const WOOD_GLYPH = "#c4a574";

export default async function AppleIcon() {
  const fontData = await readFile(
    join(process.cwd(), "AbbaGarima-Regular.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: WOOD_BG,
          borderRadius: 36,
        }}
      >
        <span
          style={{
            fontFamily: "AbbaGarima",
            fontSize: 120,
            color: WOOD_GLYPH,
            lineHeight: 1,
          }}
        >
          ጦ
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "AbbaGarima",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}