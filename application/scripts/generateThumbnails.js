require("dotenv").config();
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const db = require("../config/db");

// Used for directory settings
const logoDir = path.join(__dirname, "../public/images/company_logos");
const thumbDir = path.join(logoDir, "thumbnails");
const size = 200;
const thumbSize = 80;

// create the main logo directory if it doenst exist
if (!fs.existsSync(logoDir)) {
  fs.mkdirSync(logoDir, { recursive: true });
}

// create the thumbnail directory if it doesnt exist
if (!fs.existsSync(thumbDir)) {
  fs.mkdirSync(thumbDir, { recursive: true });
}

// Converts a comapny name into a safe filename lower_case
function normalizeCompanyName(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/\s+/g, "_");
}

// Gets the company itials used for image generator
function getInitials(name) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (words[0][0] + words[1][0]).toUpperCase();
}

// Generate a background color based on company name
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 45%)`;
}

// This function builds a simple logo using the background and initials 
function makeSvg(companyName) {
  const initials = getInitials(companyName);
  const bg = stringToColor(companyName);

  return `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" rx="24" ry="24" fill="${bg}" />
      <text
        x="50%"
        y="50%"
        dy=".1em"
        text-anchor="middle"
        font-family="Arial, Helvetica, sans-serif"
        font-size="72"
        font-weight="bold"
        fill="white"
      >${initials}</text>
    </svg>
  `;
}

// generate logo function
async function generateLogos() {
    // database query to get all unqiue names
  const sql = `
    SELECT DISTINCT company_name
    FROM job_listings
    WHERE company_name IS NOT NULL
      AND company_name <> ''
    ORDER BY company_name
  `;
  db.query(sql, async (err, rows) => {
    if (err) {
      console.error("Database query error:", err);
      process.exit(1);
    }

    console.log(`Found ${rows.length} unique companies.`);
    // loop through the companys and use our funtions from earlier
    for (const row of rows) {
      const companyName = row.company_name;
      const safeBase = normalizeCompanyName(companyName);

      const fullLogoPath = path.join(logoDir, `${safeBase}.png`);
      const thumbPath = path.join(thumbDir, `${safeBase}.png`);

      try {
        const svg = makeSvg(companyName);

        // Generate main logo
        await sharp(Buffer.from(svg))
          .png()
          .toFile(fullLogoPath);

        // Generate thumbnail
        await sharp(Buffer.from(svg))
          .resize(thumbSize, thumbSize)
          .png()
          .toFile(thumbPath);

        const thumbUrl = `/images/company_logos/thumbnails/${safeBase}.png`;

        // update our database using logo url
        await new Promise((resolve, reject) => {
          db.query(
            `UPDATE job_listings SET logo_url = ? WHERE company_name = ?`,
            [thumbUrl, companyName],
            (updateErr) => {
              if (updateErr) reject(updateErr);
              else resolve();
            }
          );
        });

        console.log(`Generated logo + thumbnail for ${companyName}`);
      } catch (genErr) {
        console.error(`Failed for ${companyName}:`, genErr);
      }
    }

    console.log("Logo generation finished.");
    process.exit(0);
  });
}

// start
generateLogos();