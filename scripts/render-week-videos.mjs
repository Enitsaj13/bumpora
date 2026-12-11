import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "public/media/development");
const weeks = JSON.parse(
  await readFile(join(root, "src/lib/weekly-animations.json"), "utf8"),
);
const selected = process.argv.slice(2).map(Number);
const width = 640;
const height = 480;
const fps = 12;
const frames = fps * 7;
const tau = Math.PI * 2;

const path = (d, fill = "url(#skin)", options = "") =>
  `<path d="${d}" fill="${fill}" ${options}/>`;
const oval = (x, y, rx, ry, fill = "url(#skin)") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const line = (d, width, color = "#ad5d57") =>
  path(
    d,
    "none",
    `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`,
  );
const limb = (d, width) =>
  line(d, width + 3, "#9d544d") + line(d, width, "url(#skin)");
const xml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function cellStage(stage, phase) {
  if (stage === "cells") {
    const distance = 4 + (23 * (1 - Math.cos(phase))) / 2;
    return (
      oval(0, 0, 74, 74, "#f8d5c88c") +
      oval(0, 0, 68, 68, "#f4b1a5b0") +
      [-1, 1]
        .map(
          (side) =>
            oval(side * distance, 0, 31, 35) +
            oval(side * distance, 0, 10, 11, "#a4667a"),
        )
        .join("")
    );
  }
  if (stage === "implantation") {
    const shell = Array.from({ length: 18 }, (_, index) => {
      const angle = (tau * index) / 18;
      return oval(
        58 * Math.cos(angle),
        49 * Math.sin(angle),
        10,
        12,
        "#efac9d",
      );
    }).join("");
    return (
      path(
        "M-138 61C-94 45-71 77-29 61C20 40 49 40 78 57C106 74 131 64 142 53L142 91L-138 91Z",
        "#e6acaa",
      ) +
      `<g transform="translate(0 ${-14 + 4 * Math.sin(phase)})">${oval(0, 0, 62, 52, "#f8d5c8")}${shell}${oval(-17, 17, 25, 17, "#c67d8e")}${oval(-28, 12, 7, 7, "#e8a4a0")}</g>`
    );
  }
  return ["#d78793", "#e9a697", "#f3c797"]
    .map((color, index) => {
      const y = -40 + index * 33;
      return path(
        `M-116 ${y}Q-65 ${y - 24} 0 ${y}T116 ${y}Q70 ${y + 24} 0 ${y + 20}T-116 ${y}Z`,
        color,
      );
    })
    .join("");
}

function embryo(stage, week) {
  if (stage === "early-embryo") {
    return (
      path(
        "M-30-93C-84-91-106-51-88-9C-75 20-57 18-52 46C-45 79-5 108 35 90C64 77 73 50 69 32C53 52 27 65 5 44C-20 21-7-9 4-31C18-62 1-89-30-93Z",
      ) +
      line(
        "M-48-83Q-88-70-91-35Q-93-10-66 17Q-39 30-38 59Q-23 87 10 93",
        5,
        "#dd9494",
      ) +
      oval(-24, 3, 16, 12, "#d48c80") +
      (week === 7 ? oval(-5, 38, 14, 11) + oval(-36, -54, 5, 5, "#98657b") : "")
    );
  }
  const larger = week === 10;
  return (
    path(
      "M-63-101C-103-84-98-34-64-20C-44-10-44-1-41 22C-38 50-13 77 25 83C46 87 65 74 71 56C59 61 39 60 26 44C9 25 12 8 2-9C-7-23-37-24-39-50C-39-65-27-70-32-86C-35-99-51-106-63-101Z",
    ) +
    path(
      "M-66-104C-110-100-117-52-92-28C-75-11-52-13-33-23C-21-30-21-46-27-55C-32-62-22-69-30-78C-40-100-53-106-66-104Z",
    ) +
    oval(-64, -56, 7, 6, "#a16a7b") +
    limb(larger ? "M-40-5Q-7 12-3-19" : "M-42-1Q-9 17-6-4", larger ? 15 : 18) +
    limb("M6 54Q42 43 30 20", larger ? 17 : 20) +
    oval(28, 20, 13, 9)
  );
}

const poses = {
  "early-fetus": {
    head: [-42, -55, 54, 60],
    torso:
      "M-57-19C-38-35-7-32 9-7C27 22 52 38 36 69C22 98-23 83-47 54C-70 28-73 4-57-19Z",
    arm: "M-30-4Q23 21 24-37",
    leg: "M15 52Q68 34 50 5Q37-12 27 1",
    armWidth: 15,
    legWidth: 22,
    tilt: -8,
  },
  "mid-fetus": {
    head: [-41, -62, 50, 53],
    torso:
      "M-59-21C-39-34-9-34 6-14C17 15 48 35 48 60C45 93 10 104-21 86C-50 70-75 39-70 9Q-68-11-59-21Z",
    arm: "M-24-13Q31 19 9-40",
    leg: "M13 63Q64 68 62 26Q60 7 37 15",
    armWidth: 20,
    legWidth: 30,
    tilt: -20,
  },
  "late-fetus": {
    head: [-44, -62, 49, 50],
    torso:
      "M-64-21C-40-39-21-36-3-18C28 10 56 26 63 51C71 81 40 106 3 103C-39 102-76 60-79 26C-83 7-75-11-64-21Z",
    arm: "M-24-10Q30 14 13-27Q8-39-1-35",
    leg: "M25 66Q80 52 57 14Q47-2 26 16",
    armWidth: 25,
    legWidth: 36,
    tilt: -35,
  },
  "near-term": {
    head: [-43, -55, 53, 51],
    torso:
      "M-69-16C-45-34-17-30 7-5C39 12 74 39 72 67C70 103 23 118-22 92C-70 67-86 17-69-16Z",
    arm: "M-21-3Q31 13 10-27Q5-40-5-31",
    leg: "M35 70Q83 51 59 15Q42-10 25 10",
    armWidth: 28,
    legWidth: 39,
    tilt: 155,
  },
};

function fetus(stage, phase) {
  const {
    head: [x, y, rx, ry],
    torso,
    arm,
    leg,
    armWidth,
    legWidth,
    tilt,
  } = poses[stage];
  const face = path(
    `M${x + rx - 20} ${y - 30}Q${x + rx + 5} ${y - 26} ${x + rx + 5} ${y - 4}q13 9 4 14q-6 3-6 10q4 18-21 20q-30-3-37-20Z`,
  );
  return `<g transform="rotate(${tilt + 3 * Math.sin(phase)})">${limb("M-44 45Q0 91 48 56Q54 37 36 28", legWidth - 6)}${path(torso)}${oval(x, y, rx, ry)}${face}${line(`M${x + rx - 14} ${y - 5}q9 5 15 0`, 2.4)}${line(`M${x + rx - 8} ${y + 22}q7 2 10 0`, 1.7)}${oval(x - 15, y + 4, 11, 14, "#e5a596")}${line(`M${x - 18} ${y - 2}q9-3 8 8`, 2)}${limb(leg, legWidth)}${limb(arm, armWidth)}</g>`;
}

function artwork(week, phase) {
  if (["cells", "implantation", "layers"].includes(week.stage))
    return cellStage(week.stage, phase);
  if (week.stage.endsWith("embryo")) return embryo(week.stage, week.week);
  return fetus(week.stage, phase);
}

function frameSvg(week, frame) {
  const phase = (tau * frame) / frames;
  const scale = 1.1 + 0.035 * (1 - Math.cos(phase));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 640 480">
    <defs>
      <radialGradient id="paper" cx="50%" cy="45%" r="75%"><stop stop-color="#f8e6dc"/><stop offset="1" stop-color="#d9a0a1"/></radialGradient>
      <radialGradient id="halo"><stop stop-color="#ffebd6"/><stop offset="1" stop-color="#e3a19a" stop-opacity=".17"/></radialGradient>
      <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd7ad"/><stop offset=".48" stop-color="#e9a48a"/><stop offset="1" stop-color="#ba6b65"/></linearGradient>
    </defs>
    <rect width="640" height="480" fill="url(#paper)"/>
    <path d="M0 351Q144 385 283 355T640 362V480H0Z" fill="#fff0e0" opacity=".37"/>
    <g transform="translate(320 207)">
      <circle r="148" fill="url(#halo)"/>
      <circle r="148" fill="none" stroke="#9c6066" stroke-opacity=".34"/>
      <circle r="134" fill="none" stroke="#a46465" stroke-opacity=".29" stroke-dasharray="1 7"/>
      <g transform="translate(${2 * Math.sin(phase)} ${4 * Math.cos(phase)}) scale(${scale})">${artwork(week, phase)}</g>
      <circle transform="rotate(${(360 * frame) / frames})" cy="-148" r="4" fill="#fdf1dd" stroke="#a96770" stroke-width="1"/>
    </g>
    <text x="320" y="40" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="bold" letter-spacing="3" fill="#5d3842">WEEK ${week.week}</text>
    <text x="320" y="392" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#472c35">${xml(week.title)}</text>
    <text x="320" y="425" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="2" fill="#623b47">STAGE ILLUSTRATION</text>
  </svg>`;
}

const scratch = await mkdtemp(join(tmpdir(), "bumpora-week-videos-"));
try {
  const encoder = join(scratch, "encode");
  execFileSync(
    "swiftc",
    [
      join(dirname(fileURLToPath(import.meta.url)), "encode-week-video.swift"),
      "-O",
      "-o",
      encoder,
    ],
    { stdio: "inherit" },
  );
  for (const week of weeks.filter(
    ({ week }) => !selected.length || selected.includes(week),
  )) {
    const name = `week-${week.week}${week.revision ? `-v${week.revision}` : ""}`;
    const temporaryVideo = join(scratch, `${name}.mp4`);
    const child = spawn(
      encoder,
      [temporaryVideo, width, height, fps, frames].map(String),
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const closed = once(child, "close");
    for (let frame = 0; frame < frames; frame += 1) {
      const picture = sharp(Buffer.from(frameSvg(week, frame)));
      if (frame === 0)
        await picture
          .clone()
          .jpeg({ quality: 86 })
          .toFile(join(output, `${name}.jpg`));
      const rgba = await picture.ensureAlpha().raw().toBuffer();
      for (let byte = 0; byte < rgba.length; byte += 4) {
        const red = rgba[byte];
        rgba[byte] = rgba[byte + 2];
        rgba[byte + 2] = red;
      }
      if (!child.stdin.write(rgba)) await once(child.stdin, "drain");
    }
    child.stdin.end();
    const [status] = await closed;
    if (status !== 0) throw new Error(`Encoding failed for ${name}`);
    await rename(temporaryVideo, join(output, `${name}.mp4`));
    process.stdout.write(`Rendered ${name}\n`);
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
